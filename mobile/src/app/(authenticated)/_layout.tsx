import { Colors } from "@/constants/theme";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { useAuth } from "../../../contexts/authContext";
import { StaffChat } from "../../../components/staffChat";

export default function AuthenticatedLayout() {
  const { loading, signed } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !signed) {
      router.replace("/login");
    }
  }, [loading, router, signed]);

  if (loading || !signed) {
    return null;
  }

  return (
    <>
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: Colors.dark.background,
        },
        headerTintColor: Colors.dark.text,
        headerTitleStyle: {
          fontWeight: "600",
        },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="dashboard" options={{ headerShown: false }} />
      <Stack.Screen name="order" options={{ headerShown: false }} />
      <Stack.Screen
        name="finish"
        options={{ headerShown: true, headerTitle: "finalizar pedido" }}
      />
    </Stack>
    <StaffChat />
    </>
  );
}
