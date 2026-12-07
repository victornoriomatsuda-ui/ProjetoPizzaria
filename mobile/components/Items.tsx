import { SymbolView } from "expo-symbols";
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
          {item.amount}x · {formatPrice(item.product.price * item.amount)}
        </Text>
      </View>

      <Pressable
        style={styles.removeButton}
        onPress={() => onRemove(item.id)}
        accessibilityRole="button"
        accessibilityLabel={`Remover ${item.product?.name}`}
        hitSlop={8}
      >
        <SymbolView
          name={{ ios: "xmark", android: "close", web: "close" }}
          tintColor="#DC2626"
          size={18}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  product: {
    color: "#18181B",
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600",
  },
  detail: {
    color: "#52525B",
    fontFamily: "monospace",
    fontSize: 12,
    lineHeight: 16,
  },
  removeButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    backgroundColor: "#F3F4F6",
  },
});
