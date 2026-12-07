import { SymbolView } from "expo-symbols";
import { useRouter } from "expo-router";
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
import { useAuth } from "../../contexts/authContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.brandHeader}>
            <View style={styles.brandIcon}>
              <SymbolView
                name={{
                  ios: "fork.knife",
                  android: "local_pizza",
                  web: "local_pizza",
                }}
                tintColor="#FFFFFF"
                size={24}
              />
            </View>
            <Text style={styles.brandName}>Pizzaria</Text>
            <Text style={styles.subtitle}>Entre na sua conta</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <View style={styles.inputContainer}>
                <SymbolView
                  name={{ ios: "envelope", android: "mail", web: "mail" }}
                  tintColor="#52525B"
                  size={18}
                  style={styles.leadingIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  placeholderTextColor="#71717A"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  accessibilityLabel="Email"
                  returnKeyType="next"
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Senha</Text>
              <View style={styles.inputContainer}>
                <SymbolView
                  name={{ ios: "lock.fill", android: "lock", web: "lock" }}
                  tintColor="#52525B"
                  size={18}
                  style={styles.leadingIcon}
                />
                <TextInput
                  style={[styles.input, styles.passwordInput]}
                  placeholder="Digite sua senha"
                  placeholderTextColor="#71717A"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!passwordVisible}
                  autoComplete="current-password"
                  accessibilityLabel="Senha"
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                />
                <Pressable
                  style={styles.visibilityButton}
                  onPress={() => setPasswordVisible((visible) => !visible)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    passwordVisible ? "Ocultar senha" : "Mostrar senha"
                  }
                  hitSlop={8}
                >
                  <SymbolView
                    name={
                      passwordVisible
                        ? {
                            ios: "eye.slash",
                            android: "visibility_off",
                            web: "visibility_off",
                          }
                        : {
                            ios: "eye",
                            android: "visibility",
                            web: "visibility",
                          }
                    }
                    tintColor="#52525B"
                    size={18}
                  />
                </Pressable>
              </View>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.submitButton,
                pressed && styles.submitButtonPressed,
              ]}
              onPress={handleLogin}
              disabled={loading}
              accessibilityRole="button"
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitButtonText}>Acessar</Text>
              )}
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#141416",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 16,
  },
  card: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#E5E7EB",
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
  },
  brandHeader: {
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  brandIcon: {
    width: 32,
    height: 32,
    marginBottom: 8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    backgroundColor: "#DC2626",
  },
  brandName: {
    color: "#18181B",
    fontSize: 24,
    lineHeight: 28,
    fontWeight: "700",
  },
  subtitle: {
    marginTop: 4,
    color: "#52525B",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500",
  },
  form: {
    gap: 12,
    padding: 16,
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
    height: 44,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 6,
    backgroundColor: "#FFFFFF",
  },
  leadingIcon: {
    position: "absolute",
    left: 12,
    zIndex: 1,
  },
  input: {
    height: "100%",
    paddingLeft: 40,
    paddingRight: 12,
    color: "#18181B",
    fontSize: 14,
    fontWeight: "500",
  },
  passwordInput: {
    paddingRight: 44,
  },
  visibilityButton: {
    position: "absolute",
    right: 8,
    padding: 4,
  },
  submitButton: {
    minHeight: 44,
    marginTop: 4,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    backgroundColor: "#DC2626",
  },
  submitButtonPressed: {
    opacity: 0.9,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "600",
  },
});
