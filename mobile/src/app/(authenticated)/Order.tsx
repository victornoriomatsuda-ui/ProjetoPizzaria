import { Colors, Spacing } from "@/constants/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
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
import { Button } from "../../../components/button";
import { OrderItem } from "../../../components/Items";
import { QuantityControl } from "../../../components/QuantityControl";
import { Select } from "../../../components/select";
import api from "../../../services/api";
import { Category, Item, Product } from "../../../types";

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
      console.log(error);
    } finally {
      setLoadingAddItem(false);
    }
  }

  async function handleRemoveItem(item_id: string) {
    try {
      await api.delete("/order/remove", {
        params: { item_id: item_id },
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
        <ActivityIndicator size={48} color={Colors.dark.background} />
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <View style={styles.headerContent}>
        <Text style={styles.headerTitle}>Mesa {table}</Text>
        <Pressable
          style={styles.closeButton}
          onPress={() => router.back()}
        ></Pressable>
      </View>
      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        <Select
          label="Categorias"
          placeholder="Selecione a categoria"
          options={categories.map((c) => ({ label: c.name, value: c.id }))}
          selectedValue={selectedCategories}
          onValueChange={setSelectedCategories}
        />

        {loadingProduct ? (
          <ActivityIndicator size="small" />
        ) : (
          selectedCategories && (
            <Select
              placeholder="Selecione um produto"
              options={products.map((p) => ({ label: p.name, value: p.id }))}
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
          <Button title="Adicionar" onPress={handleAddItem}></Button>
        )}

        {items.length > 0 && (
          <View style={styles.itemSection}>
            <Text style={styles.itemTitle}>Itens adicionados</Text>
            {items.map((i) => (
              <OrderItem item={i} key={i.id} onRemove={handleRemoveItem} />
            ))}
          </View>
        )}

        {items.length > 0 && (
          <View style={styles.footer}>
            <Button title="Avançar" onPress={handleAdvance} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.dark.backgroundElement,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    backgroundColor: Colors.dark.backgroundElement,
    borderBottomWidth: 1,
    paddingBottom: Spacing.six,
    paddingHorizontal: Spacing.six,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
  },
  closeButton: {
    backgroundColor: Colors.dark.textSecondary,
    height: 24,
    width: 24,
  },
  scrollContent: {
    padding: Spacing.five,
    gap: 14,
  },
  quantitySection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.five,
  },
  quantityLabel: {
    color: Colors.dark.text,
    fontSize: 28,
    fontWeight: "bold",
  },
  itemSection: {
    marginTop: Spacing.four,
    gap: Spacing.three,
  },
  itemTitle: {
    color: Colors.dark.text,
    fontWeight: "bold",
    fontSize: 24,
  },
  footer: {
    paddingTop: 24,
  },
});
