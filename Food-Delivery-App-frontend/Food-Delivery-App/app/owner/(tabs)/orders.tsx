import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import {
  deleteRestaurantOrderAPI,
  getRestaurantOrdersAPI,
  updateRestaurantOrderStatusAPI,
} from "../../../lib/services/adminOrderService";

type TabType = "pending" | "running" | "delivered";

type BackendOrderItem = {
  id?: number;
  quantity?: number;
  totalPrice?: number;
  food?: {
    id?: number;
    name?: string;
    price?: number;
    restaurant?: {
      id?: number;
      name?: string;
    };
  };
};

type BackendOrder = {
  id: number | string;
  orderStatus?: string;
  totalAmount?: number;
  totalPrice?: number;
  createdAt?: string;
  restaurant?: {
    id?: number;
    name?: string;
  };
  items?: BackendOrderItem[];
};

type DisplayOrder = {
  id: string;
  status: string;
  total: number;
  restaurantName: string;
  createdAt: string;
  items: {
    id: string;
    name: string;
    qty: number;
    price: number;
  }[];
};

export default function OwnerOrdersScreen() {
  const [selectedTab, setSelectedTab] = useState<TabType>("pending");
  const [orders, setOrders] = useState<BackendOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await getRestaurantOrdersAPI();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("GET RESTAURANT ORDERS ERROR:", error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [])
  );

  const normalizedOrders = useMemo<DisplayOrder[]>(() => {
    return orders.map((order) => {
      const rawStatus = (order.orderStatus || "").toLowerCase();

      let status = "pending";

      if (
        rawStatus.includes("pending") ||
        rawStatus.includes("placed") ||
        rawStatus.includes("created")
      ) {
        status = "pending";
      } else if (
        rawStatus.includes("accepted") ||
        rawStatus.includes("confirm")
      ) {
        status = "accepted";
      } else if (rawStatus.includes("hold")) {
        status = "hold";
      } else if (
        rawStatus.includes("way") ||
        rawStatus.includes("delivery") ||
        rawStatus.includes("shipped") ||
        rawStatus.includes("out_for_delivery")
      ) {
        status = "on_the_way";
      } else if (
        rawStatus.includes("delivered") ||
        rawStatus.includes("completed")
      ) {
        status = "delivered";
      } else if (
        rawStatus.includes("cancel") ||
        rawStatus.includes("rejected")
      ) {
        status = "cancelled";
      }

      return {
        id: String(order.id),
        status,
        total: Number(order.totalAmount ?? order.totalPrice ?? 0),
        restaurantName:
          order.restaurant?.name ||
          order.items?.[0]?.food?.restaurant?.name ||
          "Restaurant",
        createdAt: order.createdAt
          ? new Date(order.createdAt).toLocaleString()
          : "",
        items: (order.items || []).map((item, index) => ({
          id: String(item.id ?? index),
          name: item.food?.name || "Food Item",
          qty: Number(item.quantity ?? 1),
          price: Number(item.food?.price ?? 0),
        })),
      };
    });
  }, [orders]);

  const pendingOrders = useMemo(() => {
    return normalizedOrders.filter((order) => order.status === "pending");
  }, [normalizedOrders]);

  const runningOrders = useMemo(() => {
    return normalizedOrders.filter(
      (order) =>
        order.status === "accepted" ||
        order.status === "hold" ||
        order.status === "on_the_way"
    );
  }, [normalizedOrders]);

  const deliveredOrders = useMemo(() => {
    return normalizedOrders.filter(
      (order) => order.status === "delivered" || order.status === "cancelled"
    );
  }, [normalizedOrders]);

  const data = useMemo(() => {
    if (selectedTab === "pending") return pendingOrders;
    if (selectedTab === "running") return runningOrders;
    return deliveredOrders;
  }, [selectedTab, pendingOrders, runningOrders, deliveredOrders]);

  const handleUpdateStatus = async (orderId: string, status: string) => {
    try {
      await updateRestaurantOrderStatusAPI(orderId, status);
      await loadOrders();
      Alert.alert("Success", `Order updated to ${status}`);
    } catch (error: any) {
      console.log("UPDATE ORDER STATUS ERROR:", error);
      Alert.alert("Failed", error?.message || "Could not update order");
    }
  };

  const handleCancel = async (orderId: string) => {
    try {
      await deleteRestaurantOrderAPI(orderId);
      await loadOrders();
      Alert.alert("Success", "Order cancelled successfully");
    } catch (error: any) {
      console.log("DELETE ORDER ERROR:", error);
      Alert.alert("Failed", error?.message || "Could not cancel order");
    }
  };

  const getStatusText = (status: string) => {
    if (status === "pending") return "Waiting for owner response";
    if (status === "accepted") return "Preparing food";
    if (status === "hold") return "Order on hold";
    if (status === "on_the_way") return "Order is on the way";
    if (status === "delivered") return "Order delivered";
    if (status === "cancelled") return "Order cancelled";
    return "";
  };

  const StatusBadge = ({ status }: { status: string }) => {
    const isPending = status === "pending";
    const isAccepted = status === "accepted";
    const isHold = status === "hold";
    const isWay = status === "on_the_way";
    const isDelivered = status === "delivered";
    const isCancelled = status === "cancelled";

    return (
      <View
        style={[
          styles.statusBadge,
          isPending && styles.pendingBadge,
          isAccepted && styles.acceptedBadge,
          isHold && styles.holdBadge,
          isWay && styles.onWayBadge,
          isDelivered && styles.deliveredBadge,
          isCancelled && styles.cancelledBadge,
        ]}
      >
        <Text
          style={[
            styles.statusBadgeText,
            isPending && styles.pendingBadgeText,
            isAccepted && styles.acceptedBadgeText,
            isHold && styles.holdBadgeText,
            isWay && styles.onWayBadgeText,
            isDelivered && styles.deliveredBadgeText,
            isCancelled && styles.cancelledBadgeText,
          ]}
        >
          {status === "on_the_way"
            ? "On The Way"
            : status.charAt(0).toUpperCase() + status.slice(1)}
        </Text>
      </View>
    );
  };

  const ActionButtons = ({ order }: { order: DisplayOrder }) => {
    if (order.status === "pending") {
      return (
        <View style={styles.actionRow}>
          <Pressable
            style={[styles.actionBtn, styles.acceptBtn]}
            onPress={() => handleUpdateStatus(order.id, "accepted")}
          >
            <Text style={styles.acceptBtnText}>Accept</Text>
          </Pressable>

          <Pressable
            style={[styles.actionBtn, styles.holdBtn]}
            onPress={() => handleUpdateStatus(order.id, "hold")}
          >
            <Text style={styles.holdBtnText}>Hold</Text>
          </Pressable>

          <Pressable
            style={[styles.actionBtn, styles.cancelBtn]}
            onPress={() => handleCancel(order.id)}
          >
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </Pressable>
        </View>
      );
    }

    if (order.status === "accepted" || order.status === "hold") {
      return (
        <View style={styles.actionRow}>
          <Pressable
            style={[styles.actionBtn, styles.primaryBtn]}
            onPress={() => handleUpdateStatus(order.id, "on_the_way")}
          >
            <Text style={styles.primaryBtnText}>On The Way</Text>
          </Pressable>

          <Pressable
            style={[styles.actionBtn, styles.cancelBtn]}
            onPress={() => handleCancel(order.id)}
          >
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </Pressable>
        </View>
      );
    }

    if (order.status === "on_the_way") {
      return (
        <View style={styles.actionRow}>
          <Pressable
            style={[styles.actionBtn, styles.primaryBtn]}
            onPress={() => handleUpdateStatus(order.id, "delivered")}
          >
            <Text style={styles.primaryBtnText}>Complete</Text>
          </Pressable>
        </View>
      );
    }

    return null;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Orders</Text>
      </View>

      <View style={styles.tabRow}>
        <Pressable
          style={[
            styles.tabBtn,
            selectedTab === "pending" && styles.tabBtnActive,
          ]}
          onPress={() => setSelectedTab("pending")}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === "pending" && styles.tabTextActive,
            ]}
          >
            Requests ({pendingOrders.length})
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.tabBtn,
            selectedTab === "running" && styles.tabBtnActive,
          ]}
          onPress={() => setSelectedTab("running")}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === "running" && styles.tabTextActive,
            ]}
          >
            Running ({runningOrders.length})
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.tabBtn,
            selectedTab === "delivered" && styles.tabBtnActive,
          ]}
          onPress={() => setSelectedTab("delivered")}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === "delivered" && styles.tabTextActive,
            ]}
          >
            History ({deliveredOrders.length})
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>Loading orders...</Text>
          </View>
        ) : data.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Ionicons name="receipt-outline" size={56} color="#c8ced8" />
            <Text style={styles.emptyTitle}>No orders here</Text>
            <Text style={styles.emptySub}>
              Orders will appear here based on their current status.
            </Text>
          </View>
        ) : (
          data.map((order) => (
            <View key={order.id} style={styles.card}>
              <View style={styles.topLine}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.orderId}>Order ID: {order.id}</Text>
                  <Text style={styles.restaurantName}>
                    {order.restaurantName}
                  </Text>
                </View>
                <StatusBadge status={order.status} />
              </View>

              <Text style={styles.metaText}>{getStatusText(order.status)}</Text>

              <View style={styles.itemsWrap}>
                {order.items.map((item) => (
                  <View key={`${order.id}-${item.id}`} style={styles.itemRow}>
                    <Text style={styles.itemText}>
                      {item.qty}x {item.name}
                    </Text>
                    <Text style={styles.itemPrice}>
                      ৳{item.price * item.qty}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={styles.bottomLine}>
                <Text style={styles.dateText}>{order.createdAt}</Text>
                <Text style={styles.totalText}>৳{order.total}</Text>
              </View>

              <ActionButtons order={order} />
            </View>
          ))
        )}

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 14,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#20263a",
  },
  tabRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  tabBtn: {
    flex: 1,
    height: 46,
    borderRadius: 16,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  tabBtnActive: {
    backgroundColor: "#ff7a1a",
  },
  tabText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#6b7280",
  },
  tabTextActive: {
    color: "#fff",
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 20,
  },
  emptyWrap: {
    marginTop: 80,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  emptyTitle: {
    marginTop: 14,
    fontSize: 22,
    fontWeight: "800",
    color: "#20263a",
  },
  emptySub: {
    marginTop: 8,
    textAlign: "center",
    color: "#8b90a1",
    fontSize: 14,
    lineHeight: 22,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
  },
  topLine: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  orderId: {
    fontSize: 18,
    fontWeight: "900",
    color: "#20263a",
  },
  restaurantName: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: "700",
    color: "#6b7280",
  },
  metaText: {
    marginTop: 10,
    fontSize: 14,
    color: "#8b90a1",
    fontWeight: "600",
  },
  itemsWrap: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#f0f2f5",
    gap: 10,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  itemText: {
    flex: 1,
    color: "#20263a",
    fontSize: 15,
    fontWeight: "600",
  },
  itemPrice: {
    marginLeft: 12,
    color: "#20263a",
    fontSize: 15,
    fontWeight: "800",
  },
  bottomLine: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#f0f2f5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dateText: {
    color: "#8b90a1",
    fontSize: 13,
    fontWeight: "600",
  },
  totalText: {
    color: "#ff7a1a",
    fontSize: 22,
    fontWeight: "900",
  },
  statusBadge: {
    paddingHorizontal: 12,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "800",
  },
  pendingBadge: {
    backgroundColor: "#fff4eb",
  },
  pendingBadgeText: {
    color: "#ff7a1a",
  },
  acceptedBadge: {
    backgroundColor: "#ecfdf3",
  },
  acceptedBadgeText: {
    color: "#10b981",
  },
  holdBadge: {
    backgroundColor: "#fff7e8",
  },
  holdBadgeText: {
    color: "#f59e0b",
  },
  onWayBadge: {
    backgroundColor: "#eef6ff",
  },
  onWayBadgeText: {
    color: "#2563eb",
  },
  deliveredBadge: {
    backgroundColor: "#ecfdf3",
  },
  deliveredBadgeText: {
    color: "#10b981",
  },
  cancelledBadge: {
    backgroundColor: "#feeff0",
  },
  cancelledBadgeText: {
    color: "#ef4444",
  },
  actionRow: {
    marginTop: 16,
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  actionBtn: {
    height: 42,
    borderRadius: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  acceptBtn: {
    backgroundColor: "#10b981",
  },
  acceptBtnText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 14,
  },
  holdBtn: {
    backgroundColor: "#fff7e8",
    borderWidth: 1,
    borderColor: "#fbd38d",
  },
  holdBtnText: {
    color: "#f59e0b",
    fontWeight: "800",
    fontSize: 14,
  },
  cancelBtn: {
    backgroundColor: "#feeff0",
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  cancelBtnText: {
    color: "#ef4444",
    fontWeight: "800",
    fontSize: 14,
  },
  primaryBtn: {
    backgroundColor: "#ff7a1a",
  },
  primaryBtnText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 14,
  },
});