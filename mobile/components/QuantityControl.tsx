import { Colors, Spacing } from "@/constants/theme";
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
        style={[styles.Button, quantity <= 1 && { backgroundColor: "#2E3135" }]}
        onPress={onDecrement}
      >
        <Text style={styles.ButtonText}>-</Text>
      </Pressable>

      <View style={styles.quantitycontainer}>
        <Text style={styles.quantityText}>{quantity}</Text>
      </View>

      <Pressable style={styles.Button} onPress={onIncrement}>
        <Text style={styles.ButtonText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignContent: "center",
    justifyContent: "center",
    gap: 14,
  },
  Button: {
    backgroundColor: Colors.dark.backgroundElement,
    padding: Spacing.two,
    borderRadius: 4,
  },
  ButtonText: {
    fontSize: 24,
    fontWeight: "bold",
  },
  quantitycontainer: {
    alignSelf: "center",
  },
  quantityText: {
    color: Colors.dark.text,
    fontSize: 24,
  },
});
