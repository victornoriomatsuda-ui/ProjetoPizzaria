import express, {Request, ErrorRequestHandler, Response, NextFunction} from 'express'
import "dotenv/config";
import cors from "cors"
import { createServer } from "node:http";
import { verify } from "jsonwebtoken";
import { Server } from "socket.io";
import { router } from './routes';
import {
    ChatIO,
    ChatSocketData,
    STAFF_CHAT_ROOM,
    setChatIO,
} from "./services/chat/chatSocket";
import { canAccessStaffChat } from "./services/chat/chatAuthorization";
import { ChatService } from "./services/chat/chatService";
import { prisma } from "./prisma";
import { connectRedis } from "./config/redis";

const CHAT_MESSAGE_CLEANUP_INTERVAL_MS = 60 * 1000;
const chatService = new ChatService();
const app = express();
const httpServer = createServer(app);

app.use(express.json());
app.use(cors());
app.use(router);
app.use((error:ErrorRequestHandler, _:Request, res:Response,_next:NextFunction) =>{
    if(error instanceof Error){
        return res.status(400).json({
            error: error.message
        })
    }
    return res.status(500).json({
        error:"Internal server error",
    })
})

const io: ChatIO = new Server(httpServer, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
    },
});

io.use(async (socket, next) => {
    const { token, channel } = socket.handshake.auth as {
        token?: unknown;
        channel?: unknown;
    };

    if (typeof token !== "string" || (channel !== "WEB" && channel !== "MOBILE")) {
        next(new Error("Credenciais inválidas."));
        return;
    }

    try {
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            throw new Error("JWT_SECRET não configurado.");
        }

        const payload = verify(token, jwtSecret) as { sub?: unknown };
        if (typeof payload.sub !== "string") {
            next(new Error("Credenciais inválidas."));
            return;
        }

        const user = await prisma.user.findUnique({
            where: { id: payload.sub },
            select: { id: true, role: true },
        });

        if (!user || !canAccessStaffChat(user.role, channel)) {
            next(new Error("Acesso ao chat não autorizado."));
            return;
        }

        socket.data = {
            userId: user.id,
            role: user.role,
            channel,
        } satisfies ChatSocketData;
        next();
    } catch (error) {
        console.error("Falha na autenticação do socket do chat:", error);
        next(new Error("Não foi possível autenticar a conexão."));
    }
});

io.on("connection", (socket) => {
    socket.join(STAFF_CHAT_ROOM);
    socket.join(`user:${socket.data.userId}`);
});

setChatIO(io);

async function deleteExpiredChatMessages(): Promise<void> {
    try {
        const deletedCount = await chatService.deleteExpiredMessages();
        if (deletedCount > 0) {
            console.log(`Mensagens expiradas do chat excluídas: ${deletedCount}`);
        }
    } catch (error) {
        console.error("Falha ao excluir mensagens expiradas do chat:", error);
    }
}

void deleteExpiredChatMessages();
setInterval(() => {
    void deleteExpiredChatMessages();
}, CHAT_MESSAGE_CLEANUP_INTERVAL_MS);

const PORT = process.env.PORT! || 3333;

async function startServer(): Promise<void> {
    await connectRedis();

    httpServer.listen(PORT, () => {
        console.log(`Servidor rodando em http://localhost:${PORT}`)
    });
}

void startServer();