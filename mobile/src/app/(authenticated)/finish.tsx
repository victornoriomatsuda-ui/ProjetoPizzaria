import { Colors } from "@/constants/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    KeyboardAvoidingView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { Button } from "../../../components/button";
import api from "../../../services/api";

export default function Finish() {
  const router = useRouter();
  const { order_id, table } = useLocalSearchParams<{
    order_id: string;
    table: string;
  }>();
  const [loading, setLoading] = useState(false);

  async function handleFinishOrder() {
    try {
      setLoading(true);

      await api.put("order/send", {
        order_id: order_id,
      });

      router.dismissAll();
      router.replace("/(authenticated)/dashboard");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={"padding"}>
      <ScrollView>
        <View>
          <Text style={styles.text}>Deseja finalizar pedido?</Text>
          <Text style={styles.text}>Mesa:{table}</Text>
        </View>
        <Button
          title="Finalziar Pedido"
          loading={loading}
          onPress={handleFinishOrder}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  text: {
    fontSize: 80,
  },
});
