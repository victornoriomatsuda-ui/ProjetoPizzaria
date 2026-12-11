"use client";

import { apiClient, getApiUrl } from "@/lib/api";
import {
  ChatMessage,
  ChatMessagePage,
  isUrgentChatMessage,
  mergeChatMessages,
} from "@/lib/chat";
import { MessageCircle, Send, X } from "lucide-react";
import {
  FormEvent,
  KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { io } from "socket.io-client";

interface StaffChatProps {
  token: string;
}

interface UnreadResponse {
  count: number;
}

const chatHeaders = { "x-client-channel": "WEB" };

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

export function StaffChat({ token }: StaffChatProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadError, setLoadError] = useState("");
  const [sendError, setSendError] = useState("");
  const [readError, setReadError] = useState("");
  const [unreadError, setUnreadError] = useState("");
  const [connected, setConnected] = useState(false);
  const [sending, setSending] = useState(false);
  const openRef = useRef(open);
  const shouldScrollRef = useRef(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const refreshUnread = useCallback(async () => {
    try {
      const result = await apiClient<UnreadResponse>("/chat/unread", {
        token,
        headers: chatHeaders,
      });
      setUnread(result.count);
      setUnreadError("");
    } catch (error) {
      setUnreadError(getErrorMessage(error));
    }
  }, [token]);

  const markRead = useCallback(
    async (lastReadMessageId: string) => {
      try {
        const result = await apiClient<UnreadResponse>("/chat/read", {
          method: "POST",
          token,
          headers: chatHeaders,
          body: JSON.stringify({ lastReadMessageId }),
        });
        setUnread(result.count);
        setReadError("");
      } catch (error) {
        setReadError(getErrorMessage(error));
      }
    },
    [token],
  );

  const loadLatest = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    shouldScrollRef.current = true;

    try {
      const page = await apiClient<ChatMessagePage>("/chat/messages?limit=50", {
        token,
        headers: chatHeaders,
      });
      setMessages((current) => mergeChatMessages(current, page.messages));
      setNextCursor(page.nextCursor);

      const latestMessage = page.messages.at(-1);
      if (latestMessage) {
        await markRead(latestMessage.id);
      } else {
        await refreshUnread();
      }
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [markRead, refreshUnread, token]);

  useEffect(() => {
    void refreshUnread();

    let active = true;
    let socket: ReturnType<typeof io> | null = null;

    void getApiUrl()
      .then((url) => {
        if (!active) return;

        socket = io(url, {
          auth: { token, channel: "WEB" },
        });
        socket.on("connect", () => {
          setConnected(true);
          void refreshUnread();
          if (openRef.current) void loadLatest();
        });
        socket.on("disconnect", () => setConnected(false));
        socket.on("connect_error", () => setConnected(false));
        socket.on("chat:new-message", (message: ChatMessage) => {
          setMessages((current) => mergeChatMessages(current, [message]));
          if (openRef.current) {
            shouldScrollRef.current = true;
            void markRead(message.id);
          }
        });
        socket.on("chat:unread-updated", (payload: UnreadResponse) => {
          setUnread(payload.count);
          setUnreadError("");
        });
      })
      .catch((error: unknown) => {
        setConnected(false);
        setUnreadError(getErrorMessage(error));
      });

    return () => {
      active = false;
      socket?.disconnect();
    };
  }, [loadLatest, markRead, refreshUnread, token]);

  useEffect(() => {
    if (open) void loadLatest();
  }, [loadLatest, open]);

  useEffect(() => {
    if (open && shouldScrollRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      shouldScrollRef.current = false;
    }
  }, [messages, open]);

  async function loadOlderMessages() {
    if (!nextCursor || loadingOlder) return;

    setLoadingOlder(true);
    setLoadError("");
    try {
      const page = await apiClient<ChatMessagePage>(
        `/chat/messages?limit=50&before=${encodeURIComponent(nextCursor)}`,
        { token, headers: chatHeaders },
      );
      setMessages((current) => mergeChatMessages(current, page.messages));
      setNextCursor(page.nextCursor);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setLoadingOlder(false);
    }
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();

    if (!content || Array.from(content).length > 500 || sending) return;

    setSending(true);
    setSendError("");
    try {
      const message = await apiClient<ChatMessage>("/chat/messages", {
        method: "POST",
        token,
        headers: chatHeaders,
        body: JSON.stringify({ content }),
      });
      shouldScrollRef.current = true;
      setMessages((current) => mergeChatMessages(current, [message]));
      setDraft("");
      await markRead(message.id);
    } catch (error) {
      setSendError(getErrorMessage(error));
    } finally {
      setSending(false);
    }
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 lg:left-[19rem]">
      {open && (
        <section
          aria-label="Chat da equipe"
          className="mb-3 flex h-[min(34rem,calc(100dvh-6rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-[#3b3b40] bg-[#222225] text-[#f4f4f5] shadow-2xl"
        >
          <header className="flex items-center justify-between border-b border-[#3b3b40] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold">Chat da equipe</h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#a1a1aa]">
                <span
                  aria-hidden="true"
                  className={`size-2 rounded-full ${connected ? "bg-emerald-500" : "bg-amber-500"}`}
                />
                {connected ? "Conectado" : "Reconectando…"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar chat"
              className="rounded-md p-2 text-[#a1a1aa] hover:bg-[#323236] hover:text-white focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </header>

          <div
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto px-3 py-4"
          >
            {nextCursor && (
              <button
                type="button"
                onClick={loadOlderMessages}
                disabled={loadingOlder}
                className="w-full rounded-md py-2 text-xs text-[#a1a1aa] hover:bg-[#2e2e32] disabled:opacity-60"
              >
                {loadingOlder ? "Carregando…" : "Carregar mensagens anteriores"}
              </button>
            )}

            {loading && messages.length === 0 && (
              <p className="py-8 text-center text-sm text-[#a1a1aa]">
                Carregando mensagens…
              </p>
            )}
            {!loading && messages.length === 0 && !loadError && (
              <p className="py-8 text-center text-sm text-[#a1a1aa]">
                Ainda não há mensagens. Comece a conversa.
              </p>
            )}
            {messages.map((message) => (
              <article
                key={message.id}
                className={`max-w-[90%] rounded-lg px-3 py-2 text-sm ${
                  isUrgentChatMessage(message.content)
                    ? "bg-red-700 text-white"
                    : "bg-[#323236] text-[#f4f4f5]"
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-3 text-xs opacity-80">
                  <span className="font-semibold">
                    {message.author.name || "Funcionário"}
                  </span>
                  <time dateTime={message.createdAt}>
                    {new Date(message.createdAt).toLocaleTimeString("pt-BR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                </div>
                <p className="whitespace-pre-wrap wrap-break-words">
                  {message.content}
                </p>
              </article>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {(loadError || readError || unreadError) && (
            <div className="border-t border-[#3b3b40] px-3 py-2 text-xs text-red-300">
              {loadError ? (
                <div className="flex items-center justify-between gap-2">
                  <span>Não foi possível carregar: {loadError}</span>
                  <button
                    type="button"
                    onClick={() => void loadLatest()}
                    className="shrink-0 underline"
                  >
                    Tentar novamente
                  </button>
                </div>
              ) : (
                <span>
                  {readError
                    ? `Não foi possível atualizar a leitura: ${readError}`
                    : `Não foi possível sincronizar não lidas: ${unreadError}`}
                </span>
              )}
            </div>
          )}

          <form
            onSubmit={sendMessage}
            className="border-t border-[#3b3b40] p-3"
          >
            {sendError && (
              <p role="alert" className="mb-2 text-xs text-red-300">
                Mensagem não enviada: {sendError}
              </p>
            )}
            <div className="flex items-end gap-2">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleComposerKeyDown}
                rows={2}
                aria-label="Escreva uma mensagem"
                placeholder="Escreva uma mensagem…"
                className="min-h-10 flex-1 resize-none rounded-md border border-[#45454b] bg-[#18181b] px-3 py-2 text-sm text-white outline-none placeholder:text-[#71717a] focus:border-[#dc2626]"
              />
              <button
                type="submit"
                disabled={
                  sending ||
                  !draft.trim() ||
                  Array.from(draft.trim()).length > 500
                }
                aria-label="Enviar mensagem"
                className="flex size-10 shrink-0 items-center justify-center rounded-md bg-[#dc2626] text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="size-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label={open ? "Fechar chat" : "Abrir chat"}
        className="relative flex size-12 items-center justify-center rounded-full bg-[#dc2626] text-white shadow-lg transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {open ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <MessageCircle className="size-5" aria-hidden="true" />
        )}
        {!open && unread > 0 && (
          <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-white px-1 text-center text-xs font-bold leading-5 text-red-700">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
    </div>
  );
}
