import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getUserOrders } from "../../lib/services/orderHistoryService";

type TabType = "ongoing" | "history";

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
  status:
    | "pending"
    | "accepted"
    | "hold"
    | "on_the_way"
    | "delivered"
    | "cancelled";
  total: number;
  restaurantName: string;
  restaurantId: string;
  createdAt: string;
  items: {
    id: string;
    foodId: string;
    name: string;
    qty: number;
    price: number;
  }[];
};

export default function MyOrdersScreen() {
  const [activeTab, setActiveTab] = useState<TabType>("ongoing");
  const [orders, setOrders] = useState<BackendOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = async (showPullRefresh = false) => {
    try {
      if (showPullRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await getUserOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("GET USER ORDERS ERROR:", error);
      setOrders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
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

      let status: DisplayOrder["status"] = "pending";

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
        restaurantId: String(
          order.restaurant?.id ||
            order.items?.[0]?.food?.restaurant?.id ||
            ""
        ),
        createdAt: order.createdAt
          ? new Date(order.createdAt).toLocaleString()
          : "",
        items: (order.items || []).map((item, index) => ({
          id: String(item.id ?? index),
          foodId: String(item.food?.id ?? ""),
          name: item.food?.name || "Food Item",
          qty: Number(item.quantity ?? 1),
          price: Number(item.food?.price ?? 0),
        })),
      };
    });
  }, [orders]);

  const ongoingOrders = normalizedOrders.filter(
    (order) =>
      order.status === "pending" ||
      order.status === "accepted" ||
      order.status === "hold" ||
      order.status === "on_the_way"
  );

  const historyOrders = normalizedOrders.filter(
    (order) => order.status === "delivered" || order.status === "cancelled"
  );

  const list = activeTab === "ongoing" ? ongoingOrders : historyOrders;

  const getFriendlyStatus = (status: DisplayOrder["status"]) => {
    if (status === "pending") return "Waiting for restaurant response";
    if (status === "accepted") return "Restaurant accepted your order";
    if (status === "hold") return "Order is temporarily on hold";
    if (status === "on_the_way") return "Your order is on the way";
    if (status === "delivered") return "Order delivered successfully";
    if (status === "cancelled") return "Order was cancelled";
    return "";
  };

  const getStatusLabel = (status: DisplayOrder["status"]) => {
    if (status === "on_the_way") return "On The Way";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const StatusBadge = ({ status }: { status: DisplayOrder["status"] }) => {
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
          {getStatusLabel(status)}
        </Text>
      </View>
    );
  };

  const openTracking = (order: DisplayOrder) => {
    router.push({
      pathname: "/track-order",
      params: {
        orderId: order.id,
        invoice: order.id,
        restaurantName: order.restaurantName,
        status: order.status,
      },
    });
  };

  const openReview = (order: DisplayOrder) => {
    const firstFoodId = order.items?.[0]?.foodId || "";

    if (!order.restaurantId || !firstFoodId) {
      return;
    }

    router.push({
      pathname: "/review",
      params: {
        restaurantId: order.restaurantId,
        foodId: firstFoodId,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadOrders(true)}
          />
        }
      >
        <View style={styles.topRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color="#20263a" />
          </Pressable>

          <Text style={styles.headerTitle}>My Orders</Text>

          <Pressable style={styles.refreshBtn} onPress={() => loadOrders(true)}>
            <Ionicons name="refresh-outline" size={20} color="#ff7a1a" />
          </Pressable>
        </View>

        <View style={styles.tabRow}>
          <Pressable
            style={styles.tabBtn}
            onPress={() => setActiveTab("ongoing")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "ongoing" && styles.tabTextActive,
              ]}
            >
              Ongoing
            </Text>
            {activeTab === "ongoing" ? <View style={styles.activeLine} /> : null}
          </Pressable>

          <Pressable
            style={styles.tabBtn}
            onPress={() => setActiveTab("history")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "history" && styles.tabTextActive,
              ]}
            >
              History
            </Text>
            {activeTab === "history" ? <View style={styles.activeLine} /> : null}
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Loading orders...</Text>
          </View>
        ) : list.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No orders found</Text>
          </View>
        ) : (
          list.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.imagePlaceholder}>
                <Ionicons name="receipt-outline" size={28} color="#9ca3af" />
              </View>

              <View style={styles.orderInfo}>
                <Text style={styles.restaurantName}>
                  {order.restaurantName}
                </Text>

                <Text style={styles.orderId}>Order ID: {order.id}</Text>

                <Text style={styles.orderItems} numberOfLines={2}>
                  {order.items.length > 0
                    ? order.items
                        .map((item) => `${item.qty}x ${item.name}`)
                        .join(", ")
                    : "No items"}
                </Text>

                <Text style={styles.itemCount}>
                  {order.items.reduce((sum, item) => sum + item.qty, 0)} items
                </Text>

                <Text style={styles.orderTime}>{order.createdAt}</Text>
                <Text style={styles.orderStatusInfo}>
                  {getFriendlyStatus(order.status)}
                </Text>

                {activeTab === "ongoing" ? (
                  <Pressable
                    style={styles.trackBtn}
                    onPress={() => openTracking(order)}
                  >
                    <Ionicons name="navigate-outline" size={16} color="#fff" />
                    <Text style={styles.trackBtnText}>Track Order</Text>
                  </Pressable>
                ) : null}

                {activeTab === "history" &&
                order.status === "delivered" &&
                order.restaurantId &&
                order.items?.[0]?.foodId ? (
                  <Pressable
                    style={styles.reviewBtn}
                    onPress={() => openReview(order)}
                  >
                    <Ionicons name="star-outline" size={16} color="#fff" />
                    <Text style={styles.reviewBtnText}>Leave Review</Text>
                  </Pressable>
                ) : null}
              </View>

              <View style={styles.rightWrap}>
                <Text style={styles.totalText}>৳{order.total}</Text>
                <StatusBadge status={order.status} />
              </View>
            </View>
          ))
        )}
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
    padding: 18,
    paddingBottom: 120,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
  },
  refreshBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#fff4eb",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    marginLeft: 14,
    fontSize: 20,
    fontWeight: "700",
    color: "#20263a",
  },
  tabRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    marginBottom: 18,
  },
  tabBtn: {
    flex: 1,
    alignItems: "center",
    paddingBottom: 12,
  },
  tabText: {
    fontSize: 16,
    color: "#9ca3af",
    fontWeight: "500",
  },
  tabTextActive: {
    color: "#ff7a1a",
    fontWeight: "700",
  },
  activeLine: {
    marginTop: 10,
    width: 34,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#ff7a1a",
  },
  orderCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 14,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  imagePlaceholder: {
    width: 76,
    height: 76,
    borderRadius: 18,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  orderInfo: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: "800",
    color: "#20263a",
  },
  orderId: {
    marginTop: 4,
    fontSize: 13,
    color: "#8b90a1",
    fontWeight: "600",
  },
  orderItems: {
    marginTop: 6,
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 20,
    fontWeight: "500",
  },
  itemCount: {
    marginTop: 6,
    fontSize: 13,
    color: "#ff7a1a",
    fontWeight: "700",
  },
  orderTime: {
    marginTop: 6,
    fontSize: 12,
    color: "#9ca3af",
    fontWeight: "500",
  },
  orderStatusInfo: {
    marginTop: 6,
    fontSize: 12,
    color: "#6b7280",
    fontWeight: "600",
    lineHeight: 18,
  },
  trackBtn: {
    marginTop: 12,
    alignSelf: "flex-start",
    height: 38,
    borderRadius: 12,
    backgroundColor: "#ff7a1a",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  trackBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "800",
  },
  reviewBtn: {
    marginTop: 12,
    alignSelf: "flex-start",
    height: 38,
    borderRadius: 12,
    backgroundColor: "#10b981",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  reviewBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "800",
  },
  rightWrap: {
    alignItems: "flex-end",
    marginLeft: 12,
  },
  totalText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#20263a",
    marginBottom: 10,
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
    textTransform: "capitalize",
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
  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 22,
    alignItems: "center",
    marginTop: 20,
  },
  emptyText: {
    color: "#8b90a1",
    fontSize: 15,
    fontWeight: "600",
  },
});