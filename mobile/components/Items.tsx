import { Colors, Spacing } from "@/constants/theme";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Item } from "../types";
import { formatPrice } from "../utils/format";

interface OrderItemProps {
  item: Item;
  onRemove: (item_id: string) => Promise<void>;
}

export function OrderItem({ item, onRemove }: OrderItemProps) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.product}>{item.product?.name}</Text>
        <Text style={styles.detail}>
          {item.amount}x | {formatPrice(item.product.price)}
        </Text>
      </View>

      <Pressable onPress={() => onRemove(item.id)}>
        <Text style={styles.deleteButton}>X</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.background,
    borderRadius: 8,
    padding: Spacing.four,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
  },
  product: {
    color: Colors.dark.text,
    fontSize: 24,
    marginBottom: 4,
  },
  detail: {
    color: Colors.dark.textSecondary,
  },
  deleteButton: {
    color: "rgb(255, 0, 0)",
  },
});
