import { Request, Response } from "express";
import {
  chatHistoryQuerySchema,
  chatMessageBodySchema,
  chatReadBodySchema,
} from "../../schemas/chatSchema";
import {
  ChatCursorError,
  ChatService,
} from "../../services/chat/chatService";
import {
  publishChatMessage,
  publishUnreadCount,
} from "../../services/chat/chatSocket";
import { ChatContentError } from "../../services/chat/chatUtils";

const chatService = new ChatService();

export class ChatController {
  async listMessages(req: Request, res: Response): Promise<void> {
    try {
      const { limit, before } = chatHistoryQuerySchema.parse(req.query);
      const page = await chatService.listMessages(limit ?? 50, before);
      res.json(page);
    } catch (error) {
      if (error instanceof ChatCursorError) {
        res.status(400).json({ error: error.message });
        return;
      }

      console.error("Falha ao carregar o histórico do chat:", error);
      res.status(500).json({ error: "Não foi possível carregar o histórico." });
    }
  }

  async createMessage(req: Request, res: Response): Promise<void> {
    try {
      const { content } = chatMessageBodySchema.parse(req.body);
      const message = await chatService.createMessage(req.user_id, content);

      void publishChatMessage(message, chatService).catch((error: unknown) => {
        console.error("Mensagem persistida, mas falhou sua distribuição:", error);
      });

      res.status(201).json(message);
    } catch (error) {
      if (error instanceof ChatContentError) {
        res.status(400).json({ error: error.message });
        return;
      }

      console.error("Falha ao enviar mensagem no chat:", error);
      res.status(500).json({ error: "Não foi possível enviar a mensagem." });
    }
  }

  async markRead(req: Request, res: Response): Promise<void> {
    try {
      const { lastReadMessageId } = chatReadBodySchema.parse(req.body);
      const count = await chatService.markRead(req.user_id, lastReadMessageId);
      publishUnreadCount(req.user_id, count);
      res.json({ count });
    } catch (error) {
      if (error instanceof ChatCursorError) {
        res.status(400).json({ error: error.message });
        return;
      }

      console.error("Falha ao atualizar a leitura do chat:", error);
      res.status(500).json({ error: "Não foi possível atualizar as mensagens lidas." });
    }
  }

  async unreadCount(req: Request, res: Response): Promise<void> {
    try {
      const count = await chatService.getUnreadCount(req.user_id);
      res.json({ count });
    } catch (error) {
      console.error("Falha ao consultar mensagens não lidas:", error);
      res.status(500).json({ error: "Não foi possível consultar mensagens não lidas." });
    }
  }
}
