import { SymbolView } from "expo-symbols";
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

      <Pressable
        style={styles.selectButton}
        onPress={() => setModal(true)}
        accessibilityRole="button"
        accessibilityLabel={label || placeholder}
      >
        <Text
          style={[
            styles.selectText,
            !selectedOption && styles.placeholderText,
          ]}
        >
          {displayText}
        </Text>
        <SymbolView
          name={{
            ios: "chevron.down",
            android: "expand_more",
            web: "expand_more",
          }}
          tintColor="#52525B"
          size={18}
        />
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
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: item.value === selectedValue,
                  }}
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
    gap: 4,
  },
  label: {
    color: "#18181B",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
  selectButton: {
    height: 44,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "space-between",
    flexDirection: "row",
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
  },
  selectText: {
    flex: 1,
    marginRight: 8,
    color: "#18181B",
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
  },
  placeholderText: {
    color: "#71717A",
  },
  modal: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    width: "100%",
    maxWidth: 480,
    maxHeight: "80%",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  modalTitle: {
    color: "#18181B",
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
  },
  optionItem: {
    minHeight: 48,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  optionText: {
    color: "#18181B",
    fontSize: 14,
    lineHeight: 20,
  },
  optionSelected: {
    color: "#DC2626",
    fontWeight: "700",
  },
});
