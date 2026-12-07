import { SymbolView } from "expo-symbols";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import api from "../../../services/api";
import { Item, Order } from "../../../types";
import { formatPrice } from "../../../utils/format";

export default function Finish() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { order_id, table } = useLocalSearchParams<{
    order_id: string;
    table: string;
  }>();
  const [loading, setLoading] = useState(false);
  const [loadingOrder, setLoadingOrder] = useState(true);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOrder() {
      try {
        const response = await api.get<Order>("/order/detail", {
          params: { order_id },
        });
        if (active) {
          setOrder(response.data);
        }
      } catch {
        if (active) {
          setError("Não foi possível carregar o resumo do pedido.");
        }
      } finally {
        if (active) {
          setLoadingOrder(false);
        }
      }
    }

    if (order_id) {
      void loadOrder();
    } else {
      setError("Não foi possível identificar este pedido.");
      setLoadingOrder(false);
    }

    return () => {
      active = false;
    };
  }, [order_id]);

  const items = order?.items ?? [];
  const total = items.reduce(
    (sum: number, item: Item) => sum + item.product.price * item.amount,
    0,
  );

  async function handleFinishOrder() {
    if (!order_id || items.length === 0 || !order) {
      return;
    }

    try {
      setError("");
      setLoading(true);

      await api.put("order/send", {
        order_id: order_id,
      });

      router.dismissAll();
      router.replace("/(authenticated)/dashboard");
    } catch {
      setError("Não foi possível enviar o pedido à cozinha. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
     

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.confirmationIcon}>
              <SymbolView
                name={{
                  ios: "fork.knife",
                  android: "restaurant_menu",
                  web: "restaurant_menu",
                }}
                tintColor="#4ADE80"
                size={26}
              />
            </View>
            <Text style={styles.title}>Deseja finalizar o pedido?</Text>
            <Text style={styles.description}>
              O pedido será enviado imediatamente para a cozinha.
            </Text>
          </View>

          <View style={styles.summary}>
            <View style={styles.tableSummary}>
              <View style={styles.tableLabel}>
                <SymbolView
                  name={{
                    ios: "rectangle.grid.1x2",
                    android: "table_restaurant",
                    web: "table_restaurant",
                  }}
                  tintColor="#52525B"
                  size={20}
                />
                <Text style={styles.tableText}>Mesa {order?.table ?? table}</Text>
              </View>
              {loadingOrder ? (
                <ActivityIndicator size="small" color="#DC2626" />
              ) : (
                <Text style={styles.totalText}>{formatPrice(total)}</Text>
              )}
            </View>

            {loadingOrder ? (
              <View style={styles.loadingItems}>
                <ActivityIndicator size="small" color="#DC2626" />
                <Text style={styles.loadingText}>Carregando itens do pedido...</Text>
              </View>
            ) : items.length > 0 ? (
              <View style={styles.itemList}>
                {items.map((item) => (
                  <View key={item.id} style={styles.itemRow}>
                    <View style={styles.itemDescription}>
                      <Text style={styles.itemName}>{item.product.name}</Text>
                      <Text style={styles.itemQuantity}>
                        {item.amount}x · {formatPrice(item.product.price)}
                      </Text>
                    </View>
                    <Text style={styles.itemTotal}>
                      {formatPrice(item.product.price * item.amount)}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyItems}>Este pedido não tem itens.</Text>
            )}

            {!!error && <Text style={styles.errorText}>{error}</Text>}
          </View>

          <View style={styles.actions}>
            <Pressable
              style={({ pressed }) => [
                styles.finishButton,
                (pressed || loading) && styles.finishButtonPressed,
              ]}
              onPress={handleFinishOrder}
              disabled={loading || loadingOrder || items.length === 0 || !order}
              accessibilityRole="button"
            >
              {loading ? (
                <ActivityIndicator color="#4ADE80" />
              ) : (
                <>
                  <SymbolView
                    name={{
                      ios: "checkmark.circle.fill",
                      android: "check_circle",
                      web: "check_circle",
                    }}
                    tintColor="#4ADE80"
                    size={20}
                  />
                  <Text style={styles.finishButtonText}>Finalizar Pedido</Text>
                </>
              )}
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.editButton,
                pressed && styles.editButtonPressed,
              ]}
              onPress={() => router.back()}
              accessibilityRole="button"
              disabled={loading}
            >
              <Text style={styles.editButtonText}>Voltar e editar</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#141416",
  },
  header: {
    minHeight: 64,
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#222225",
    borderBottomWidth: 1,
    borderBottomColor: "#323236",
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
  },
  headerTitle: {
    color: "#F4F4F5",
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 16,
  },
  card: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
  },
  cardHeader: {
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  confirmationIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    backgroundColor: "#1E3326",
  },
  title: {
    color: "#18181B",
    fontSize: 24,
    lineHeight: 28,
    fontWeight: "700",
    textAlign: "center",
  },
  description: {
    color: "#52525B",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500",
    textAlign: "center",
  },
  summary: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  tableSummary: {
    minHeight: 48,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 6,
    backgroundColor: "#F3F4F6",
  },
  tableLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tableText: {
    color: "#18181B",
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
  },
  totalText: {
    color: "#18181B",
    fontFamily: "monospace",
    fontSize: 13,
    lineHeight: 16,
    fontWeight: "600",
  },
  loadingItems: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  loadingText: {
    color: "#52525B",
    fontSize: 12,
    lineHeight: 16,
  },
  itemList: {
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  itemRow: {
    minHeight: 48,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  itemDescription: {
    flex: 1,
    gap: 4,
  },
  itemName: {
    color: "#18181B",
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
  },
  itemQuantity: {
    color: "#52525B",
    fontFamily: "monospace",
    fontSize: 12,
    lineHeight: 16,
  },
  itemTotal: {
    color: "#18181B",
    fontFamily: "monospace",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
  emptyItems: {
    paddingVertical: 8,
    color: "#52525B",
    fontSize: 14,
    lineHeight: 20,
  },
  errorText: {
    color: "#B91C1C",
    fontSize: 12,
    lineHeight: 16,
  },
  actions: {
    padding: 16,
    gap: 8,
    backgroundColor: "#F3F4F6",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  finishButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 6,
    backgroundColor: "#1E3326",
  },
  finishButtonPressed: {
    opacity: 0.8,
  },
  finishButtonText: {
    color: "#4ADE80",
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "600",
  },
  editButton: {
    minHeight: 40,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 6,
    backgroundColor: "#FFFFFF",
  },
  editButtonPressed: {
    backgroundColor: "#F3F4F6",
  },
  editButtonText: {
    color: "#18181B",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
});
