import { Colors, Spacing } from "@/constants/theme";
import { StatusBar } from "expo-status-bar";
import {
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

export default function Dashboard() {
  const { signOut } = useAuth();
  const insets = useSafeAreaInsets();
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
          <View style={[styles.header, { paddingTop: insets.top + 24 }]}>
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

          <Text >Novo pedido</Text>
          <Input placeholder="Número da mesa" />

          <Button title="Abrir mesa" onPress={() => {}} />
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
});
