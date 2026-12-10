export interface ChatMessage {
  id: string;
  content: string;
  authorId: string;
  createdAt: string;
  author: {
    id: string;
    name: string | null;
    role: "STAFF" | "ADMIN";
  };
}

export interface ChatMessagePage {
  messages: ChatMessage[];
  nextCursor: string | null;
}

export function isUrgentChatMessage(content: string): boolean {
  return content.trimStart().startsWith("!");
}

export function mergeChatMessages(
  current: ChatMessage[],
  additions: ChatMessage[],
): ChatMessage[] {
  const messages = new Map(current.map((message) => [message.id, message]));

  for (const message of additions) {
    messages.set(message.id, message);
  }

  return [...messages.values()].sort((a, b) => {
    const timeDifference =
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();

    return timeDifference || a.id.localeCompare(b.id);
  });
}
