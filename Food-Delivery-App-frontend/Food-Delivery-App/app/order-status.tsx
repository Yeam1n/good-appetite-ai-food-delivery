import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getUserOrders } from "../lib/services/orderHistoryService";

type BackendOrder = {
  id: number | string;
  orderStatus?: string;
  totalAmount?: number;
  totalPrice?: number;
  createdAt?: string;
  restaurant?: {
    id?: number | string;
    name?: string;
  };
  items?: Array<{
    id?: number;
    quantity?: number;
    food?: {
      id?: number;
      name?: string;
    };
  }>;
};

export default function OrderStatusScreen() {
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();
  const [orders, setOrders] = useState<BackendOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        const data = await getUserOrders();
        setOrders(Array.isArray(data) ? data : []);
      } catch (error) {
        console.log("GET ORDER STATUS ERROR:", error);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const order = useMemo(() => {
    if (!orders.length) return null;

    if (orderId) {
      return (
        orders.find((item) => String(item.id) === String(orderId)) || orders[0]
      );
    }

    return orders[0];
  }, [orders, orderId]);

  const currentStatus = useMemo(() => {
    const rawStatus = (order?.orderStatus || "").toLowerCase();

    if (
      rawStatus.includes("pending") ||
      rawStatus.includes("placed") ||
      rawStatus.includes("created")
    ) {
      return "pending";
    }

    if (rawStatus.includes("accepted") || rawStatus.includes("confirm")) {
      return "accepted";
    }

    if (rawStatus.includes("hold")) {
      return "hold";
    }

    if (
      rawStatus.includes("way") ||
      rawStatus.includes("delivery") ||
      rawStatus.includes("shipped")
    ) {
      return "on_the_way";
    }

    if (rawStatus.includes("delivered") || rawStatus.includes("completed")) {
      return "delivered";
    }

    if (rawStatus.includes("cancel") || rawStatus.includes("rejected")) {
      return "cancelled";
    }

    return "pending";
  }, [order]);

  const isAccepted =
    currentStatus === "accepted" ||
    currentStatus === "on_the_way" ||
    currentStatus === "delivered";

  const isOnTheWay =
    currentStatus === "on_the_way" || currentStatus === "delivered";

  const isDelivered = currentStatus === "delivered";
  const isHold = currentStatus === "hold";
  const isCancelled = currentStatus === "cancelled";

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centerBox}>
          <Text style={styles.loadingText}>Loading order status...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centerBox}>
          <Text style={styles.loadingText}>Order not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.topTitle}>Order Status</Text>
        <Text style={styles.invoiceText}>INVOICE : {order?.id ?? "N/A"}</Text>

        <View style={styles.card}>
          {isCancelled ? (
            <View style={styles.stateBox}>
              <View style={[styles.statusIcon, { backgroundColor: "#ef4444" }]}>
                <Ionicons name="close" size={28} color="#fff" />
              </View>
              <View>
                <Text style={styles.stateTitle}>Order Cancelled</Text>
                <Text style={styles.stateSub}>
                  The restaurant cancelled your order.
                </Text>
              </View>
            </View>
          ) : isHold ? (
            <View style={styles.stateBox}>
              <View style={[styles.statusIcon, { backgroundColor: "#f59e0b" }]}>
                <Ionicons name="pause" size={28} color="#fff" />
              </View>
              <View>
                <Text style={styles.stateTitle}>Order on Hold</Text>
                <Text style={styles.stateSub}>
                  The restaurant has temporarily placed your order on hold.
                </Text>
              </View>
            </View>
          ) : (
            <>
              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusIcon,
                    isAccepted ? styles.activeIcon : styles.inactiveIcon,
                  ]}
                >
                  <Ionicons name="time-outline" size={28} color="#fff" />
                </View>
                <View>
                  <Text style={styles.stateTitle}>Order Received</Text>
                  <Text style={styles.stateSub}>
                    {isAccepted
                      ? "Restaurant accepted your order"
                      : "Waiting for restaurant response"}
                  </Text>
                </View>
              </View>

              <View style={styles.line} />

              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusIcon,
                    isOnTheWay ? styles.activeIcon : styles.inactiveIcon,
                  ]}
                >
                  <MaterialCommunityIcons
                    name="motorbike"
                    size={28}
                    color="#fff"
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.stateTitle}>On the way</Text>
                  <Text style={styles.stateSub}>
                    {isOnTheWay
                      ? "Your order is on the way"
                      : "Delivery has not started yet"}
                  </Text>

                  <Pressable
                    style={styles.trackBtn}
                    onPress={() =>
                      router.push({
                        pathname: "/track-order",
                        params: {
                          orderId: String(order?.id ?? ""),
                          invoice: String(order?.id ?? "#388958"),
                          restaurantName:
                            order?.restaurant?.name ?? "Your Restaurant",
                          eta: isOnTheWay ? "10-15 mins" : "15-20 mins",
                          status: String(order?.orderStatus ?? "pending"),
                        },
                      })
                    }
                  >
                    <Text style={styles.trackBtnText}>TRACK YOUR ORDER</Text>
                    <Ionicons name="navigate-circle" size={18} color="#fff" />
                  </Pressable>
                </View>
              </View>

              <View style={styles.line} />

              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusIcon,
                    isDelivered ? styles.doneIcon : styles.inactiveIcon,
                  ]}
                >
                  <Ionicons name="checkmark" size={28} color="#fff" />
                </View>
                <View>
                  <Text style={styles.stateTitle}>Delivered</Text>
                  <Text style={styles.stateSub}>
                    {isDelivered
                      ? "Your order has been delivered"
                      : "Finish Time in 3-5 Minutes"}
                  </Text>
                </View>
              </View>
            </>
          )}
        </View>

        <Pressable
          style={styles.backBtn}
          onPress={() => router.replace("/(tabs)/home")}
        >
          <Text style={styles.backBtnText}>Back to Home</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  container: {
    paddingTop: 50,
    paddingBottom: 40,
  },
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#6b7280",
  },
  topTitle: {
    textAlign: "center",
    fontSize: 22,
    fontWeight: "800",
    color: "#20263a",
  },
  invoiceText: {
    marginTop: 8,
    textAlign: "center",
    fontSize: 15,
    fontWeight: "700",
    color: "#20263a",
  },
  card: {
    marginTop: 24,
    backgroundColor: "#fff",
    borderRadius: 28,
    marginHorizontal: 18,
    padding: 24,
    elevation: 3,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 18,
  },
  activeIcon: {
    backgroundColor: "#ff7a1a",
  },
  inactiveIcon: {
    backgroundColor: "#cbd5e1",
  },
  doneIcon: {
    backgroundColor: "#10b981",
  },
  line: {
    width: 2,
    height: 48,
    backgroundColor: "#d1d5db",
    marginLeft: 28,
    marginVertical: 8,
  },
  stateTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#20263a",
  },
  stateSub: {
    marginTop: 6,
    fontSize: 14,
    color: "#8b90a1",
    lineHeight: 22,
    maxWidth: 220,
  },
  trackBtn: {
    marginTop: 14,
    alignSelf: "flex-start",
    backgroundColor: "#ff4f9a",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  trackBtnText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "800",
  },
  backBtn: {
    marginTop: 26,
    marginHorizontal: 18,
    height: 58,
    borderRadius: 18,
    backgroundColor: "#20263a",
    alignItems: "center",
    justifyContent: "center",
  },
  backBtnText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
  },
  stateBox: {
    flexDirection: "row",
    alignItems: "center",
  },
});