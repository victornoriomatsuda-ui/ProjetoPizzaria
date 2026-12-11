import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { OrderItem } from "../../../components/Items";
import { QuantityControl } from "../../../components/QuantityControl";
import { Select } from "../../../components/select";
import api from "../../../services/api";
import { Category, Item, Product } from "../../../types";
import { formatPrice } from "../../../utils/format";

export default function Order() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { order_id, table } = useLocalSearchParams<{
    order_id: string;
    table: string;
  }>();

  const [selectedCategories, setSelectedCategories] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);

  const [selectedProduct, setSelectedProduct] = useState("");
  const [products, setProducts] = useState<Product[]>([]);

  const [quantity, setQuantity] = useState(1);
  const [items, setItems] = useState<Item[]>([]);

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProduct, setLoadingProduct] = useState(false);
  const [loadingAddItem, setLoadingAddItem] = useState(false);
  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.amount,
    0,
  );

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (selectedCategories) {
      loadProducts(selectedCategories);
    } else {
      setProducts([]);
      setSelectedCategories("");
    }
  }, [selectedCategories]);

  async function loadCategories() {
    try {
      const response = await api.get<Category[]>("/category");
      setCategories(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingCategories(false);
    }
  }

  async function loadProducts(categoryId: string) {
    try {
      setLoadingProduct(true);
      const response = await api.get<Product[]>("/category/product", {
        params: { category_id: categoryId },
      });

      setProducts(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingProduct(false);
    }
  }

  async function handleAddItem() {
    try {
      setLoadingAddItem(true);

      const response = await api.post<Item>("/order/add", {
        order_id: order_id,
        product_id: selectedProduct,
        amount: quantity,
      });

      setItems([...items, response.data]);

      setSelectedCategories("");
      setSelectedProduct("");
      setQuantity(1);
    } catch (error) {
      const apiError = axios.isAxiosError<{
        error?: string;
        details?: { message?: string }[];
      }>(error)
        ? error.response?.data?.details
            ?.map((detail) => detail.message)
            .filter(Boolean)
            .join("\n") || error.response?.data?.error
        : undefined;

      console.error(
        "Falha ao adicionar produto ao pedido:",
        apiError ?? (error instanceof Error ? error.message : error),
      );
      Alert.alert(
        "Erro ao adicionar produto",
        apiError ?? "Não foi possível adicionar o produto. Tente novamente.",
      );
    } finally {
      setLoadingAddItem(false);
    }
  }

  async function handleRemoveItem(item_id: string) {
    try {
      await api.delete("/order/remove", {
        data: { item_id: item_id, order_id: order_id },
      });
      const updatedItems = items.filter((item) => item.id !== item_id);
      setItems(updatedItems);
    } catch (error) {
      console.log(error);
    }
  }

  function handleAdvance() {
    if (items.length === 0) {
      return;
    }

    router.push({
      pathname: "/(authenticated)/finish" as any,
      params: { order_id: order_id, table: table },
    });
  }

  if (loadingCategories) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="light" />
        <ActivityIndicator size={48} color="#DC2626" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerBrand}>
          <View style={styles.headerIcon}>
            <SymbolView
              name={{
                ios: "rectangle.grid.1x2",
                android: "table_restaurant",
                web: "table_restaurant",
              }}
              tintColor="#FFFFFF"
              size={18}
            />
          </View>
          <View>
            <Text style={styles.headerTitle}>Mesa {table}</Text>
            <Text style={styles.headerSubtitle}>Novo pedido</Text>
          </View>
        </View>
        <Pressable
          style={styles.closeButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          hitSlop={8}
        >
          <SymbolView
            name={{ ios: "xmark", android: "close", web: "close" }}
            tintColor="#F87171"
            size={18}
          />
        </Pressable>
      </View>
      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={styles.scrollContentContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.builderCard}>
          <Select
            label="Categorias"
            placeholder="Selecione a categoria"
            options={categories.map((c) => ({ label: c.name, value: c.id }))}
            selectedValue={selectedCategories}
            onValueChange={setSelectedCategories}
          />

          {loadingProduct ? (
            <View style={styles.productLoading}>
              <Text style={styles.fieldLabel}>Produto</Text>
              <ActivityIndicator size="small" color="#DC2626" />
            </View>
          ) : (
            selectedCategories && (
              <Select
                label="Produto"
                placeholder="Selecione um produto"
                options={products.map((p) => ({
                  label: `${p.name} — ${formatPrice(p.price)}`,
                  value: p.id,
                }))}
                selectedValue={selectedProduct}
                onValueChange={setSelectedProduct}
              />
            )
          )}

          {selectedProduct && (
            <View style={styles.quantitySection}>
              <Text style={styles.quantityLabel}>Quantidade</Text>
              <QuantityControl
                quantity={quantity}
                onIncrement={() => setQuantity((q) => q + 1)}
                onDecrement={() => {
                  if (quantity <= 1) {
                    setQuantity(1);
                    return;
                  }
                  setQuantity((q) => q - 1);
                }}
              />
            </View>
          )}

          {selectedProduct && (
            <Pressable
              style={({ pressed }) => [
                styles.addButton,
                pressed && styles.addButtonPressed,
                loadingAddItem && styles.addButtonDisabled,
              ]}
              onPress={handleAddItem}
              disabled={loadingAddItem}
              accessibilityRole="button"
            >
              {loadingAddItem ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <SymbolView
                    name={{
                      ios: "plus.circle",
                      android: "add_circle",
                      web: "add_circle",
                    }}
                    tintColor="#FFFFFF"
                    size={18}
                  />
                  <Text style={styles.addButtonText}>Adicionar</Text>
                </>
              )}
            </Pressable>
          )}
        </View>

        {items.length > 0 && (
          <View style={styles.itemSection}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemTitle}>Itens adicionados</Text>
              <Text style={styles.totalText}>Total: {formatPrice(total)}</Text>
            </View>
            {items.map((i) => (
              <OrderItem item={i} key={i.id} onRemove={handleRemoveItem} />
            ))}
          </View>
        )}
      </ScrollView>

      {items.length > 0 && (
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          <Pressable
            style={({ pressed }) => [
              styles.advanceButton,
              pressed && styles.advanceButtonPressed,
            ]}
            onPress={handleAdvance}
            accessibilityRole="button"
          >
            <Text style={styles.advanceButtonText}>Avançar</Text>
            <SymbolView
              name={{
                ios: "arrow.right",
                android: "arrow_forward",
                web: "arrow_forward",
              }}
              tintColor="#ffffff"
              size={18}
            />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#141416",
  },
  container: {
    flex: 1,
    backgroundColor: "#141416",
  },
  header: {
    minHeight: 68,
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: "#222225",
    borderBottomWidth: 1,
    borderBottomColor: "#323236",
  },
  headerBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    backgroundColor: "#DC2626",
  },
  headerTitle: {
    color: "#F4F4F5",
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
  },
  headerSubtitle: {
    color: "#A1A1AA",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500",
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#323236",
    borderRadius: 6,
    backgroundColor: "#2E2E32",
  },
  scrollContent: {
    flex: 1,
  },
  scrollContentContainer: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 24,
    gap: 16,
  },
  builderCard: {
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
  },
  productLoading: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  fieldLabel: {
    color: "#18181B",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
  quantitySection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 4,
    gap: 12,
  },
  quantityLabel: {
    color: "#18181B",
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600",
  },
  addButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 6,
    backgroundColor: "#DC2626",
  },
  addButtonPressed: {
    opacity: 0.9,
  },
  addButtonDisabled: {
    opacity: 0.7,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "600",
  },
  itemSection: {
    gap: 8,
  },
  itemHeader: {
    minHeight: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  itemTitle: {
    color: "#F4F4F5",
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600",
  },
  totalText: {
    color: "#A1A1AA",
    fontFamily: "monospace",
    fontSize: 14,
    lineHeight: 16,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    backgroundColor: "#222225",
    borderTopWidth: 1,
    borderTopColor: "#323236",
  },
  advanceButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 6,
    backgroundColor: "#257544",
  },
  advanceButtonPressed: {
    opacity: 0.9,
  },
  advanceButtonText: {
    color: "#ffffff",
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "600",
  },
});
