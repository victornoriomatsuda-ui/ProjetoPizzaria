import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../prisma";
import {
  getChatMessageExpirationCutoff,
  normalizeChatContent,
} from "./chatUtils";

const messageInclude = {
  author: {
    select: {
      id: true,
      name: true,
      role: true,
    },
  },
} satisfies Prisma.ChatMessageInclude;

export type ChatMessageDTO = Prisma.ChatMessageGetPayload<{
  include: typeof messageInclude;
}>;

export class ChatCursorError extends Error {}

export class ChatService {
  async listMessages(limit: number, before?: string) {
    const expirationCutoff = getChatMessageExpirationCutoff();
    const cursor = before
      ? await prisma.chatMessage.findUnique({
          where: { id: before },
          select: { id: true, createdAt: true },
        })
      : null;

    if (before && !cursor) {
      throw new ChatCursorError("A mensagem usada para paginar não existe.");
    }

    const messages = await prisma.chatMessage.findMany({
      where: {
        createdAt: { gte: expirationCutoff },
        ...(cursor
          ? {
              OR: [
                { createdAt: { lt: cursor.createdAt } },
                {
                  createdAt: cursor.createdAt,
                  id: { lt: cursor.id },
                },
              ],
            }
          : {}),
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      include: messageInclude,
    });

    const hasMore = messages.length > limit;
    const page = messages.slice(0, limit).reverse();

    return {
      messages: page,
      nextCursor: hasMore ? (page[0]?.id ?? null) : null,
    };
  }

  async createMessage(authorId: string, content: string): Promise<ChatMessageDTO> {
    const normalizedContent = normalizeChatContent(content);

    return prisma.chatMessage.create({
      data: {
        content: normalizedContent,
        authorId,
      },
      include: messageInclude,
    });
  }

  async deleteExpiredMessages(): Promise<number> {
    const result = await prisma.chatMessage.deleteMany({
      where: {
        createdAt: { lt: getChatMessageExpirationCutoff() },
      },
    });

    return result.count;
  }

  async markRead(userId: string, lastReadMessageId: string): Promise<number> {
    const message = await prisma.chatMessage.findUnique({
      where: { id: lastReadMessageId },
      select: { id: true, createdAt: true },
    });

    if (!message) {
      throw new ChatCursorError("A mensagem lida não existe.");
    }

    await prisma.$executeRaw`
      INSERT INTO "ChatReadState" ("userId", "lastReadMessageId", "lastReadAt", "createdAt", "updatedAt")
      VALUES (${userId}, ${message.id}, ${message.createdAt}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT ("userId") DO UPDATE
      SET "lastReadMessageId" = EXCLUDED."lastReadMessageId",
          "lastReadAt" = EXCLUDED."lastReadAt",
          "updatedAt" = CURRENT_TIMESTAMP
      WHERE "ChatReadState"."lastReadAt" IS NULL
         OR ("ChatReadState"."lastReadAt", "ChatReadState"."lastReadMessageId")
            < (EXCLUDED."lastReadAt", EXCLUDED."lastReadMessageId")
    `;

    return this.getUnreadCount(userId);
  }

  async getUnreadCount(userId: string): Promise<number> {
    const expirationCutoff = getChatMessageExpirationCutoff();
    const readState = await prisma.chatReadState.findUnique({
      where: { userId },
      select: { lastReadMessageId: true, lastReadAt: true },
    });

    return prisma.chatMessage.count({
      where: {
        authorId: { not: userId },
        createdAt: { gte: expirationCutoff },
        ...(readState?.lastReadAt && readState.lastReadMessageId
          ? {
              OR: [
                { createdAt: { gt: readState.lastReadAt } },
                {
                  createdAt: readState.lastReadAt,
                  id: { gt: readState.lastReadMessageId },
                },
              ],
            }
          : {}),
      },
    });
  }
}
