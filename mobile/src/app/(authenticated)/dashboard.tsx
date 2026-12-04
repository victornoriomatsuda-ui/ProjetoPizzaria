import { Colors, Spacing } from "@/constants/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../../../components/button";
import { Input } from "../../../components/input";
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
        style={styles.keyBoardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.header, { paddingTop: insets.top + 24, }]}>
            <TouchableOpacity>
              <Text>
                <Button title="Sair" onPress={signOut} />
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>Pizzaria</Text>
            </View>
          </View>

          <Text>Novo pedido</Text>
          <Input style={styles.input}
            value={table}
            onChangeText={setTable}
            placeholder="Número da mesa"
            keyboardType="numeric"
          />

          <Button title="Abrir mesa" onPress={handleOpenTable} />
        </ScrollView>
      </KeyboardAvoidingView>
      <Text></Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundElement,
  },
  keyBoardContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    gap:10
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: Spacing.five,
    paddingBottom: Spacing.three,
    
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: Spacing.three,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: Spacing.five,
  },
  logoText: {
    fontSize: 34,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  input:{
    paddingBottom:Spacing.three
  }
});
