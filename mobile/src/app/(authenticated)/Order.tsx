import { Colors, Spacing } from "@/constants/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import api from "../../../services/api";
import { Category } from "../../../types";

export default function Order() {
  const router = useRouter();
  const { order_id, table } = useLocalSearchParams<{
    order_id: string;
    table: string;
  }>();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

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
});
