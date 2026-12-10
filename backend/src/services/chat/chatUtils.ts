export const CHAT_MESSAGE_MAX_LENGTH = 500;
export const CHAT_MESSAGE_TTL_MS = 24 * 60 * 60 * 1000;

export class ChatContentError extends Error {}

export function getChatMessageExpirationCutoff(now: Date = new Date()): Date {
  return new Date(now.getTime() - CHAT_MESSAGE_TTL_MS);
}

export function normalizeChatContent(content: string): string {
  const normalized = content.trim();

  if (!normalized) {
    throw new ChatContentError("A mensagem não pode estar vazia.");
  }

  if (Array.from(normalized).length > CHAT_MESSAGE_MAX_LENGTH) {
    throw new ChatContentError(
      `A mensagem deve ter no máximo ${CHAT_MESSAGE_MAX_LENGTH} caracteres.`,
    );
  }

  return normalized;
}
