import { Request, Response, NextFunction } from "express";
import { prisma } from "../prisma";
import {
  canAccessStaffChat,
  ChatClientChannel,
} from "../services/chat/chatAuthorization";

declare global {
  namespace Express {
    interface Request {
      chatChannel?: ChatClientChannel;
    }
  }
}

export async function authorizeChat(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const channel = req.get("x-client-channel");

  if (channel !== "WEB" && channel !== "MOBILE") {
    res.status(400).json({ error: "Canal do cliente inválido." });
    return;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user_id },
      select: { role: true },
    });

    if (!user) {
      res.status(401).json({ error: "Usuário não autenticado." });
      return;
    }

    if (!canAccessStaffChat(user.role, channel)) {
      res.status(403).json({ error: "Acesso ao chat permitido somente pelo app." });
      return;
    }

    req.chatChannel = channel;
    next();
  } catch (error) {
    console.error("Falha ao autorizar acesso ao chat:", error);
    res.status(500).json({ error: "Não foi possível validar o acesso ao chat." });
  }
}
