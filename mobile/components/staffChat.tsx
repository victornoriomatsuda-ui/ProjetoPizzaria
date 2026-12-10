import { useAuth } from "../contexts/authContext";
import api from "../services/api";
import { API_CONFIG } from "../config/api.config";
import {
  ChatMessage,
  ChatMessagePage,
  isUrgentChatMessage,
  mergeChatMessages,
} from "../utils/chat";
import { SymbolView } from "expo-symbols";
import { io } from "socket.io-client";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useCallback, useEffect, useRef, useState } from "react";

interface UnreadResponse {
  count: number;
}

const chatHeaders = { "x-client-channel": "MOBILE" };

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "message" in error) {
    return String(error.message);
  }

  return "Ocorreu um erro inesperado.";
}

export function StaffChat() {
  const { token, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [sending, setSending] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [readError, setReadError] = useState("");
  const [sendError, setSendError] = useState("");
  const [unreadError, setUnreadError] = useState("");
  const openRef = useRef(open);
  const shouldScrollRef = useRef(true);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const refreshUnread = useCallback(async () => {
    try {
      const { data } = await api.get<UnreadResponse>("/chat/unread", {
        headers: chatHeaders,
      });
      setUnread(data.count);
      setUnreadError("");
    } catch (error) {
      setUnreadError(getErrorMessage(error));
    }
  }, []);

  const markRead = useCallback(async (lastReadMessageId: string) => {
    try {
      const { data } = await api.post<UnreadResponse>(
        "/chat/read",
        { lastReadMessageId },
        { headers: chatHeaders },
      );
      setUnread(data.count);
      setReadError("");
    } catch (error) {
      setReadError(getErrorMessage(error));
    }
  }, []);

  const loadLatest = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    shouldScrollRef.current = true;

    try {
      const { data } = await api.get<ChatMessagePage>("/chat/messages?limit=50", {
        headers: chatHeaders,
      });
      setMessages((current) => mergeChatMessages(current, data.messages));
      setNextCursor(data.nextCursor);

      const latestMessage = data.messages.at(-1);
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
  }, [markRead, refreshUnread]);

  useEffect(() => {
    if (!token) return;

    const unreadTimer = setTimeout(() => {
      void refreshUnread();
    }, 0);
    const socket = io(API_CONFIG.BASE_URL, {
      auth: { token, channel: "MOBILE" },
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

    return () => {
      clearTimeout(unreadTimer);
      socket.disconnect();
    };
  }, [loadLatest, markRead, refreshUnread, token]);

  useEffect(() => {
    if (!open) return;

    const loadTimer = setTimeout(() => {
      void loadLatest();
    }, 0);
    return () => clearTimeout(loadTimer);
  }, [loadLatest, open]);

  useEffect(() => {
    if (open && shouldScrollRef.current) {
      listRef.current?.scrollToEnd({ animated: true });
      shouldScrollRef.current = false;
    }
  }, [messages, open]);

  async function loadOlderMessages() {
    if (!nextCursor || loadingOlder) return;

    setLoadingOlder(true);
    setLoadError("");
    try {
      const { data } = await api.get<ChatMessagePage>(
        `/chat/messages?limit=50&before=${encodeURIComponent(nextCursor)}`,
        { headers: chatHeaders },
      );
      setMessages((current) => mergeChatMessages(current, data.messages));
      setNextCursor(data.nextCursor);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setLoadingOlder(false);
    }
  }

  async function sendMessage() {
    const content = draft.trim();

    if (!content || Array.from(content).length > 500 || sending) return;

    setSending(true);
    setSendError("");
    try {
      const { data } = await api.post<ChatMessage>(
        "/chat/messages",
        { content },
        { headers: chatHeaders },
      );
      shouldScrollRef.current = true;
      setMessages((current) => mergeChatMessages(current, [data]));
      setDraft("");
      await markRead(data.id);
    } catch (error) {
      setSendError(getErrorMessage(error));
    } finally {
      setSending(false);
    }
  }

  function renderMessage({ item }: { item: ChatMessage }) {
    const urgent = isUrgentChatMessage(item.content);
    const ownMessage = item.authorId === user?.id;

    return (
      <View
        style={[
          styles.message,
          ownMessage ? styles.ownMessage : styles.otherMessage,
          urgent && styles.urgentMessage,
        ]}
      >
        <View style={styles.messageMeta}>
          <Text style={styles.author}>
            {item.author.name || "Funcionário"}
          </Text>
          <Text style={styles.timestamp}>
            {new Date(item.createdAt).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
        <Text style={styles.messageText}>{item.content}</Text>
      </View>
    );
  }

  return (
    <>
      <Modal
        visible={open}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.backdrop}>
          <KeyboardAvoidingView
            style={styles.keyboardAvoiding}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <View style={styles.panel}>
              <View style={styles.header}>
                <View>
                  <Text style={styles.title}>Chat da equipe</Text>
                  <Text style={styles.connection}>
                    {connected ? "Conectado" : "Reconectando…"}
                  </Text>
                </View>
                <Pressable
                  onPress={() => setOpen(false)}
                  accessibilityRole="button"
                  accessibilityLabel="Fechar chat"
                  hitSlop={10}
                  style={styles.closeButton}
                >
                  <SymbolView
                    name={{ ios: "xmark", android: "close", web: "close" }}
                    tintColor="#E4E4E7"
                    size={20}
                  />
                </Pressable>
              </View>

              {nextCursor && (
                <Pressable
                  onPress={loadOlderMessages}
                  disabled={loadingOlder}
                  style={styles.loadOlder}
                >
                  <Text style={styles.loadOlderText}>
                    {loadingOlder ? "Carregando…" : "Carregar mensagens anteriores"}
                  </Text>
                </Pressable>
              )}

              {loading && messages.length === 0 ? (
                <View style={styles.emptyState}>
                  <ActivityIndicator color="#DC2626" />
                  <Text style={styles.mutedText}>Carregando mensagens…</Text>
                </View>
              ) : (
                <FlatList
                  ref={listRef}
                  data={messages}
                  keyExtractor={(message) => message.id}
                  renderItem={renderMessage}
                  contentContainerStyle={styles.messageList}
                  keyboardShouldPersistTaps="handled"
                  ListEmptyComponent={
                    loadError ? (
                      <Text style={styles.errorText}>
                        Não foi possível carregar: {loadError}
                      </Text>
                    ) : (
                      <Text style={styles.emptyText}>
                        Ainda não há mensagens. Comece a conversa.
                      </Text>
                    )
                  }
                />
              )}

              {(readError || unreadError) && (
                <Text style={styles.errorText}>
                  {readError
                    ? `Não foi possível atualizar a leitura: ${readError}`
                    : `Não foi possível sincronizar não lidas: ${unreadError}`}
                </Text>
              )}

              {sendError ? (
                <Text accessibilityRole="alert" style={styles.errorText}>
                  Mensagem não enviada: {sendError}
                </Text>
              ) : null}
              {loadError && messages.length > 0 ? (
                <Pressable onPress={() => void loadLatest()} style={styles.retry}>
                  <Text style={styles.retryText}>Tentar carregar novamente</Text>
                </Pressable>
              ) : null}

              <View style={styles.composer}>
                <TextInput
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="Escreva uma mensagem…"
                  placeholderTextColor="#71717A"
                  multiline
                  accessibilityLabel="Escreva uma mensagem"
                  style={styles.input}
                  textAlignVertical="top"
                />
                <Pressable
                  onPress={() => void sendMessage()}
                  disabled={
                    sending ||
                    !draft.trim() ||
                    Array.from(draft.trim()).length > 500
                  }
                  accessibilityRole="button"
                  accessibilityLabel="Enviar mensagem"
                  style={({ pressed }) => [
                    styles.sendButton,
                    pressed && styles.pressed,
                    (sending ||
                      !draft.trim() ||
                      Array.from(draft.trim()).length > 500) &&
                      styles.disabledButton,
                  ]}
                >
                  {sending ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <SymbolView
                      name={{
                        ios: "paperplane.fill",
                        android: "send",
                        web: "send",
                      }}
                      tintColor="#FFFFFF"
                      size={18}
                    />
                  )}
                </Pressable>
              </View>
              <Text style={styles.characterCount}>
                {Array.from(draft).length}/500
              </Text>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Abrir chat"
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [
          styles.floatingButton,
          pressed && styles.pressed,
        ]}
      >
        <SymbolView
          name={{
            ios: "bubble.left.and.bubble.right.fill",
            android: "chat",
            web: "chat",
          }}
          tintColor="#FFFFFF"
          size={22}
        />
        {!open && unread > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unread > 99 ? "99+" : unread}</Text>
          </View>
        ) : null}
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  floatingButton: {
    position: "absolute",
    right: 20,
    bottom: 24,
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 26,
    backgroundColor: "#DC2626",
    elevation: 8,
    shadowColor: "#000000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },
  badgeText: {
    color: "#B91C1C",
    fontSize: 10,
    fontWeight: "700",
  },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 28,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  keyboardAvoiding: {
    width: "100%",
    maxHeight: "100%",
    alignSelf: "center",
  },
  panel: {
    minHeight: 420,
    maxHeight: "100%",
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    overflow: "hidden",
    borderRadius: 14,
    backgroundColor: "#222225",
  },
  header: {
    minHeight: 64,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#3B3B40",
  },
  title: {
    color: "#F4F4F5",
    fontSize: 16,
    fontWeight: "700",
  },
  connection: {
    marginTop: 3,
    color: "#A1A1AA",
    fontSize: 12,
  },
  closeButton: {
    padding: 8,
  },
  messageList: {
    flexGrow: 1,
    paddingHorizontal: 12,
    paddingVertical: 14,
    gap: 10,
  },
  message: {
    maxWidth: "90%",
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 10,
  },
  ownMessage: {
    alignSelf: "flex-end",
    backgroundColor: "#3B3B40",
  },
  otherMessage: {
    alignSelf: "flex-start",
    backgroundColor: "#323236",
  },
  urgentMessage: {
    backgroundColor: "#B91C1C",
  },
  messageMeta: {
    marginBottom: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  author: {
    color: "#F4F4F5",
    fontSize: 11,
    fontWeight: "700",
  },
  timestamp: {
    color: "#D4D4D8",
    fontSize: 10,
  },
  messageText: {
    color: "#FFFFFF",
    fontSize: 14,
    lineHeight: 20,
  },
  emptyState: {
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  mutedText: {
    color: "#A1A1AA",
    fontSize: 13,
  },
  emptyText: {
    paddingVertical: 36,
    color: "#A1A1AA",
    fontSize: 13,
    textAlign: "center",
  },
  loadOlder: {
    paddingVertical: 10,
    alignItems: "center",
  },
  loadOlderText: {
    color: "#D4D4D8",
    fontSize: 12,
  },
  errorText: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    color: "#FCA5A5",
    fontSize: 12,
  },
  retry: {
    alignItems: "center",
    paddingVertical: 6,
  },
  retryText: {
    color: "#FCA5A5",
    fontSize: 12,
    textDecorationLine: "underline",
  },
  composer: {
    marginHorizontal: 12,
    marginTop: 6,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  input: {
    minHeight: 44,
    maxHeight: 112,
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#45454B",
    borderRadius: 8,
    backgroundColor: "#18181B",
    color: "#FFFFFF",
    fontSize: 14,
  },
  sendButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: "#DC2626",
  },
  disabledButton: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.8,
  },
  characterCount: {
    paddingHorizontal: 14,
    paddingTop: 4,
    paddingBottom: 10,
    color: "#A1A1AA",
    fontSize: 10,
    textAlign: "right",
  },
});
