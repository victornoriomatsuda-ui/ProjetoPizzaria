import { Colors } from "@/constants/theme";
import { useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useAuth } from "../../contexts/authContext";

export default function Index() {
  const { loading, signed } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === "(authenticated)";

    if (!signed && inAuthGroup) {
      router.replace("/login");
    } else if (signed && !inAuthGroup) {
      router.replace("/(authenticated)/dashboard");
    } else if (!signed) {
      router.replace("/login");
    }
  }, [loading, signed, router]);
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.dark.textSecondary} />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundElement,
    alignItems: "center",
    justifyContent: "center",
  },
});
