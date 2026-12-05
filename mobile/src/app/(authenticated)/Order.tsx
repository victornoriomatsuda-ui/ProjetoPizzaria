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
import { Select } from "../../../components/select";
import api from "../../../services/api";
import { Category, Product } from "../../../types";

export default function Order() {
  const router = useRouter();
  const { order_id, table } = useLocalSearchParams<{
    order_id: string;
    table: string;
  }>();

  const [SelectedCategories, setSelectedCategories] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);

  const [SelectedProduct, setSelectedProduct] = useState("");
  const [products, setProducts] = useState<Product[]>([]);

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProduct, setLoadingProduct] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (SelectedCategories) {
      loadProducts(SelectedCategories);
    } else {
      setProducts([]);
      setSelectedCategories("");
    }
  }, [SelectedCategories]);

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
      <ScrollView style={styles.scrollContent}>
        <Select
          label="Categorias"
          placeholder="Selecione a categoria"
          options={categories.map((c) => ({ label: c.name, value: c.id }))}
          selectedValue={SelectedCategories}
          onValueChange={setSelectedCategories}
        />

        {loadingProduct ? (
          <ActivityIndicator size="small" />
        ) : (
          SelectedCategories && (
            <Select
              placeholder="Selecione um produto"
              options={products.map((p) => ({ label: p.name, value: p.id }))}
              selectedValue={SelectedProduct}
              onValueChange={setSelectedProduct}
            />
          )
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
});
