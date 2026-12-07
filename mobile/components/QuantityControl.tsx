import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface QuantityControlProps {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
}

export function QuantityControl({
  quantity,
  onIncrement,
  onDecrement,
}: QuantityControlProps) {
  return (
    <View style={styles.container}>
      <Pressable
        style={styles.button}
        onPress={onDecrement}
        accessibilityRole="button"
        accessibilityLabel="Diminuir quantidade"
      >
        <SymbolView
          name={{ ios: "minus", android: "remove", web: "remove" }}
          tintColor="#27272A"
          size={18}
        />
      </Pressable>

      <View style={styles.quantityContainer}>
        <Text style={styles.quantityText}>{quantity}</Text>
      </View>

      <Pressable
        style={styles.button}
        onPress={onIncrement}
        accessibilityRole="button"
        accessibilityLabel="Aumentar quantidade"
      >
        <SymbolView
          name={{ ios: "plus", android: "add", web: "add" }}
          tintColor="#27272A"
          size={18}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  button: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 6,
    backgroundColor: "#F3F4F6",
  },
  quantityContainer: {
    minWidth: 24,
    alignItems: "center",
  },
  quantityText: {
    color: "#18181B",
    fontFamily: "monospace",
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "600",
  },
});
