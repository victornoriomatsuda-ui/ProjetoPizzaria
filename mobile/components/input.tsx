import { Colors, Spacing } from "@/constants/theme";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
}

export function Input({ label, style, ...rest }: InputProps) {
  return (
    <View style={styles.formContainer}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput style={[styles.input, style]} {...rest} />
    </View>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    width: "100%",
  },
  label: {
    color: Colors.dark.background,
    fontSize: 34,
    marginBottom: Spacing.four,
  },
  input: {
    backgroundColor: Colors.dark.background,
    height: 50,
    borderRadius: 4,
    color: Colors.dark.text,
    fontSize: 24,
  },
});
