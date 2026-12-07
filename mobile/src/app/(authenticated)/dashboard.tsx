import { SymbolView } from "expo-symbols";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../../contexts/authContext";
import api from "../../../services/api";
import { Order } from "../../../types";

export default function Dashboard() {
  const { signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [table, setTable] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleOpenTable() {
    if (!table) {
      Alert.alert("Digite o número da mesa");
      return;
    }

    const tableNumber = parseInt(table);

    if (isNaN(tableNumber) || tableNumber <= 0) {
      Alert.alert("Digite o número da mesa válido");
      return;
    }

    try {
      setLoading(true);
      const response = await api.post<Order>("/order", {
        table: tableNumber,
      });

      router.push({
        pathname: "/(authenticated)/order" as any,
        params: {
          table: response.data.table.toString(),
          order_id: response.data.id,
        },
      });

      setTable("");
    } catch (error) {
      console.log(error);
      Alert.alert("Erro ao criar a mesa");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
            <View style={styles.brand}>
              <View style={styles.brandIcon}>
                <SymbolView
                  name={{
                    ios: "fork.knife",
                    android: "local_pizza",
                    web: "local_pizza",
                  }}
                  tintColor="#FFFFFF"
                  size={16}
                />
              </View>
              <View>
                <Text style={styles.brandName}>Pizzaria</Text>
                <Text style={styles.role}>Garçom</Text>
              </View>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.logoutButton,
                pressed && styles.logoutButtonPressed,
              ]}
              onPress={signOut}
              accessibilityRole="button"
              accessibilityLabel="Sair"
            >
              <SymbolView
                name={{
                  ios: "rectangle.portrait.and.arrow.right",
                  android: "logout",
                  web: "logout",
                }}
                tintColor="#E4E4E7"
                size={16}
              />
              <Text style={styles.logoutText}>Sair</Text>
            </Pressable>
          </View>

          <View style={styles.main}>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.title}>Novo pedido</Text>
                <Text style={styles.description}>
                  Informe o número da mesa para iniciar o atendimento.
                </Text>
              </View>

              <View style={styles.form}>
                <View style={styles.field}>
                  <Text style={styles.label}>Número da mesa</Text>
                  <View style={styles.inputContainer}>
                    <SymbolView
                      name={{
                        ios: "rectangle.grid.1x2",
                        android: "table_restaurant",
                        web: "table_restaurant",
                      }}
                      tintColor="#52525B"
                      size={20}
                      style={styles.tableIcon}
                    />
                    <TextInput
                      style={styles.input}
                      value={table}
                      onChangeText={setTable}
                      placeholder="Ex.: 40"
                      placeholderTextColor="#71717A"
                      keyboardType="numeric"
                      accessibilityLabel="Número da mesa"
                      returnKeyType="done"
                      onSubmitEditing={handleOpenTable}
                    />
                  </View>
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.submitButton,
                    pressed && styles.submitButtonPressed,
                    loading && styles.submitButtonDisabled,
                  ]}
                  onPress={handleOpenTable}
                  disabled={loading}
                  accessibilityRole="button"
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Text style={styles.submitButtonText}>Abrir mesa</Text>
                      <SymbolView
                        name={{
                          ios: "arrow.right",
                          android: "arrow_forward",
                          web: "arrow_forward",
                        }}
                        tintColor="#FFFFFF"
                        size={18}
                      />
                    </>
                  )}
                </Pressable>
              </View>
            </View>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#141416",
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  topBar: {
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
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  brandIcon: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    backgroundColor: "#DC2626",
  },
  brandName: {
    color: "#F4F4F5",
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "700",
  },
  role: {
    color: "#A1A1AA",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500",
  },
  logoutButton: {
    minHeight: 36,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#323236",
    borderRadius: 6,
    backgroundColor: "#2E2E32",
  },
  logoutButtonPressed: {
    opacity: 0.8,
  },
  logoutText: {
    color: "#E4E4E7",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
  main: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  card: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
  },
  cardHeader: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  title: {
    color: "#18181B",
    fontSize: 24,
    lineHeight: 28,
    fontWeight: "700",
  },
  description: {
    marginTop: 4,
    color: "#52525B",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500",
  },
  form: {
    padding: 16,
    gap: 16,
  },
  field: {
    gap: 4,
  },
  label: {
    color: "#18181B",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
  inputContainer: {
    height: 48,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 6,
    backgroundColor: "#FFFFFF",
  },
  tableIcon: {
    position: "absolute",
    left: 12,
    zIndex: 1,
  },
  input: {
    height: "100%",
    paddingLeft: 44,
    paddingRight: 12,
    color: "#18181B",
    fontFamily: "monospace",
    fontSize: 18,
    fontWeight: "600",
  },
  submitButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 6,
    backgroundColor: "#DC2626",
  },
  submitButtonPressed: {
    opacity: 0.9,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "600",
  },
  bottomSpacer: {
    height: 8,
  },
});
