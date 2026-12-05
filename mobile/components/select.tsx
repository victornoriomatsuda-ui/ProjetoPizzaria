import { Colors, Spacing } from "@/constants/theme";
import { useState } from "react";
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

interface SelectOptions {
  label: string;
  value: string;
}

interface SelectProps {
  label?: string;
  options: SelectOptions[];
  selectedValue: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
}

export function Select({
  onValueChange,
  options,
  selectedValue,
  label,
  placeholder = "Selecione",
}: SelectProps) {
  const [modal, setModal] = useState(false);
  const selectedOption = options.find((o) => o.value === selectedValue);
  const displayText = selectedOption?.label || placeholder;

  function handleChange(value: string) {
    onValueChange(value);
    setModal(false);
  }

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      <Pressable style={styles.selectButton} onPress={() => setModal(true)}>
        <Text style={styles.selectText}>{displayText}</Text>
      </Pressable>

      <Modal
        visible={modal}
        transparent
        animationType="fade"
        onRequestClose={() => setModal(false)}
      >
        <Pressable style={styles.modal} onPress={() => setModal(false)}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {label || "Selecione uma opção"}
              </Text>
            </View>

            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.optionItem}
                  onPress={() => handleChange(item.value)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      item.value === selectedValue && styles.optionSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              )}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingBottom: 8,
  },
  label: {
    color: Colors.dark.textSecondary,
    fontSize: 24,
  },
  selectButton: {
    height: 50,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "space-between",
    flexDirection: "row",
    paddingHorizontal: Spacing.four,
  },
  selectText: {
    fontSize: 24,
  },
  modal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.five,
  },
  modalContent: {
    backgroundColor: Colors.dark.background,
    width: "100%",
    maxWidth: "70%",
    borderRadius: 5,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignContent: "center",
    padding: Spacing.three,
  },
  modalTitle: {
    color: Colors.dark.text,
    fontSize: 24,
  },
  optionItem: {
    padding: Spacing.three,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  optionText: {
    color: Colors.dark.backgroundElement,
  },
  optionSelected: {
    color: Colors.dark.textSecondary,
    fontWeight: "bold",
  },
});
