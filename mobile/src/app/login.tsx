import { Colors, Spacing } from "@/constants/theme";
import { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { Button } from "../../components/button";
import { Input } from "../../components/input";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function handleLogin(){
    
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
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
            value={email}
            onChangeText={setPassword}
          />

          <Button title="Acessar" loading={loading} onPress={handleLogin}/>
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
