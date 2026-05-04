import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";

export default function OrderAcceptedScreen() {
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();

  const handleTrackOrder = () => {
    if (orderId) {
      router.push({
        pathname: "/order-status",
        params: { orderId },
      });
      return;
    }

    router.push("/profile/my-orders");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.checkCircle}>
          <Ionicons name="checkmark" size={72} color="#fff" />
        </View>

        <Text style={styles.title}>Your order has been accepted</Text>
        <Text style={styles.subtitle}>
          Your items have been placed and are now being processed by the
          restaurant.
        </Text>

        <Pressable style={styles.primaryBtn} onPress={handleTrackOrder}>
          <Text style={styles.primaryBtnText}>Track Order</Text>
        </Pressable>

        <Pressable
          style={styles.secondaryBtn}
          onPress={() => router.replace("/(tabs)/home")}
        >
          <Text style={styles.secondaryBtnText}>Back to home</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  container: {
    flex: 1,
    paddingHorizontal: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  checkCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 34,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#20263a",
    textAlign: "center",
    lineHeight: 34,
  },
  subtitle: {
    marginTop: 14,
    fontSize: 15,
    color: "#8b90a1",
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 8,
  },
  primaryBtn: {
    marginTop: 48,
    width: "100%",
    height: 60,
    borderRadius: 18,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  secondaryBtn: {
    marginTop: 18,
  },
  secondaryBtnText: {
    color: "#20263a",
    fontSize: 16,
    fontWeight: "700",
  },
});