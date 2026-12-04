import { Colors, Spacing } from "@/constants/theme";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button } from "../../components/button";
import { Input } from "../../components/input";
import { useAuth } from "../../contexts/authContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const router = useRouter();

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Campos vazios");
      return;
    }
    try {
      setLoading(true);
      await signIn(email, password);
      router.replace("/(authenticated)/dashboard");
    } catch (error) {
      Alert.alert("Erro no login");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={undefined}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>Pizzaria</Text>
        </View>

        <View style={styles.formContainer}>
          <Input
            label="Email"
            placeholder="Seu email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <Input
            label="Senha"
            placeholder="Sua senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
          ></Input>

          <Button title="Acessar" loading={loading} onPress={handleLogin} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.backgroundElement,
    flex: 1,
  },
  scrollContent: {
    justifyContent: "center",
    flexGrow: 1,
    paddingHorizontal: Spacing.five,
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
  formContainer: {
    gap: 4,
  },
});
