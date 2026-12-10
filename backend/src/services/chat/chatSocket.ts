import type { Server } from "socket.io";
import type { ChatMessageDTO, ChatService } from "./chatService";

export const STAFF_CHAT_ROOM = "staff-chat";

export interface ChatServerToClientEvents {
  "chat:new-message": (message: ChatMessageDTO) => void;
  "chat:unread-updated": (payload: { count: number }) => void;
}

export interface ChatClientToServerEvents {}

export interface ChatInterServerEvents {}

export interface ChatSocketData {
  userId: string;
  role: "STAFF" | "ADMIN";
  channel: "WEB" | "MOBILE";
}

export type ChatIO = Server<
  ChatClientToServerEvents,
  ChatServerToClientEvents,
  ChatInterServerEvents,
  ChatSocketData
>;

let chatIO: ChatIO | undefined;

export function setChatIO(io: ChatIO): void {
  chatIO = io;
}

export async function publishChatMessage(
  message: ChatMessageDTO,
  chatService: ChatService,
): Promise<void> {
  if (!chatIO) {
    throw new Error("Socket.IO do chat ainda não foi inicializado.");
  }

  chatIO.to(STAFF_CHAT_ROOM).emit("chat:new-message", message);

  const recipients = await chatIO
    .fetchSockets()
    .then((sockets) => new Set(sockets.map((socket) => socket.data.userId)));

  await Promise.all(
    [...recipients]
      .filter((userId) => userId !== message.authorId)
      .map(async (userId) => {
        const count = await chatService.getUnreadCount(userId);
        chatIO?.to(`user:${userId}`).emit("chat:unread-updated", { count });
      }),
  );
}

export function publishUnreadCount(userId: string, count: number): void {
  if (!chatIO) {
    throw new Error("Socket.IO do chat ainda não foi inicializado.");
  }

  chatIO.to(`user:${userId}`).emit("chat:unread-updated", { count });
}
