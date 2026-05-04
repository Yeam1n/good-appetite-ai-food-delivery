import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  getOwnerRestaurantOrders,
  updateOwnerOrderStatus,
} from "../../../lib/services/ownerOrderService";
import { getRestaurantReviews } from "../../../lib/services/reviewService";
import { deleteToken } from "../../../lib/storage";
import { useRestaurantOwner } from "../../../store/RestaurantOwnerContext";

type RangeType = "daily" | "weekly" | "monthly";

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

type ReviewItem = {
  id?: number | string;
  rating?: number;
  comment?: string;
};

export default function OwnerDashboardScreen() {
  const {
    restaurantProfile,
    reloadRestaurantProfile,
    clearRestaurantProfile,
  } = useRestaurantOwner();

  const [orders, setOrders] = useState<BackendOrder[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<RangeType>("daily");
  const [showRangeMenu, setShowRangeMenu] = useState(false);
  const [showRestaurantDetails, setShowRestaurantDetails] = useState(false);
  const [showSideMenu, setShowSideMenu] = useState(false);

  const reviewRestaurantId = useMemo(() => {
    return (
      (restaurantProfile as any)?.id ||
      (restaurantProfile as any)?.restaurantId ||
      (restaurantProfile as any)?.restaurant?.id ||
      null
    );
  }, [restaurantProfile]);

  const loadOrders = async () => {
    try {
      const data = await getOwnerRestaurantOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("GET OWNER ORDERS ERROR:", error);
      setOrders([]);
    }
  };

  const loadReviews = async () => {
    if (!reviewRestaurantId) {
      setReviews([]);
      return;
    }

    try {
      const data = await getRestaurantReviews(Number(reviewRestaurantId));
      setReviews(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("GET DASHBOARD REVIEWS ERROR:", error);
      setReviews([]);
    }
  };

  const loadAllData = useCallback(async () => {
    try {
      setLoading(true);
      await reloadRestaurantProfile();
      await loadOrders();
      await loadReviews();
    } finally {
      setLoading(false);
    }
  }, [reloadRestaurantProfile, reviewRestaurantId]);

  useFocusEffect(
    useCallback(() => {
      loadAllData();
    }, [loadAllData])
  );

  const normalizedOrders = useMemo(() => {
    return orders.map((order) => {
      const rawStatus = (order.orderStatus || "").toUpperCase();

      let status = "pending";

      if (rawStatus === "PENDING") {
        status = "pending";
      } else if (
        rawStatus === "OUT_FOR_DELIVERY" ||
        rawStatus === "ON_THE_WAY" ||
        rawStatus === "ACCEPTED"
      ) {
        status = "on_the_way";
      } else if (rawStatus === "DELIVERED" || rawStatus === "COMPLETED") {
        status = "delivered";
      }

      return {
        id: String(order.id),
        status,
        total: Number(order.totalAmount ?? order.totalPrice ?? 0),
        createdAt: order.createdAt || "",
        completedAt:
          rawStatus === "DELIVERED" || rawStatus === "COMPLETED"
            ? order.createdAt || ""
            : "",
      };
    });
  }, [orders]);

  const runningOrders = useMemo(() => {
    return normalizedOrders.filter((order) => order.status === "on_the_way")
      .length;
  }, [normalizedOrders]);

  const orderRequests = useMemo(() => {
    return normalizedOrders.filter((order) => order.status === "pending")
      .length;
  }, [normalizedOrders]);

  const deliveredOrders = useMemo(() => {
    return normalizedOrders.filter((order) => order.status === "delivered");
  }, [normalizedOrders]);

  const totalRevenue = useMemo(() => {
    return deliveredOrders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );
  }, [deliveredOrders]);

  const pendingOrdersPreview = useMemo(() => {
    return orders
      .filter((order) => (order.orderStatus || "").toUpperCase() === "PENDING")
      .slice(0, 5);
  }, [orders]);

  const averageRating = useMemo(() => {
    if (!reviews.length) return 0;

    const total = reviews.reduce(
      (sum, item) => sum + Number(item?.rating || 0),
      0
    );

    return total / reviews.length;
  }, [reviews]);

  const chartData = useMemo(() => {
    const now = new Date();

    if (range === "daily") {
      const labels = ["10AM", "11AM", "12PM", "01PM", "02PM", "03PM", "04PM"];

      const values = labels.map((_, index) => {
        const startHour = 10 + index;
        const endHour = startHour + 1;

        return deliveredOrders
          .filter((order) => {
            if (!order.completedAt) return false;
            const date = new Date(order.completedAt);

            return (
              date.getDate() === now.getDate() &&
              date.getMonth() === now.getMonth() &&
              date.getFullYear() === now.getFullYear() &&
              date.getHours() >= startHour &&
              date.getHours() < endHour
            );
          })
          .reduce((sum, order) => sum + Number(order.total || 0), 0);
      });

      return { labels, values };
    }

    if (range === "weekly") {
      const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const values = [0, 0, 0, 0, 0, 0, 0];

      deliveredOrders.forEach((order) => {
        if (!order.completedAt) return;
        const date = new Date(order.completedAt);
        const jsDay = date.getDay();
        const index = jsDay === 0 ? 6 : jsDay - 1;
        values[index] += Number(order.total || 0);
      });

      return { labels, values };
    }

    const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];
    const values = [0, 0, 0, 0, 0, 0, 0];
    const currentMonth = now.getMonth();

    deliveredOrders.forEach((order) => {
      if (!order.completedAt) return;
      const date = new Date(order.completedAt);
      const diff = currentMonth - date.getMonth();

      if (diff >= 0 && diff < 7) {
        values[6 - diff] += Number(order.total || 0);
      }
    });

    return { labels, values };
  }, [deliveredOrders, range]);

  const maxValue = useMemo(() => {
    const max = Math.max(...chartData.values, 0);
    return max <= 0 ? 100 : max;
  }, [chartData.values]);

  const handleAcceptOrder = async (orderId: number | string) => {
    try {
      await updateOwnerOrderStatus(orderId, "OUT_FOR_DELIVERY");
      await loadAllData();
    } catch (error) {
      console.log("ACCEPT ORDER ERROR:", error);
    }
  };

  const handleCompleteOrder = async (orderId: number | string) => {
    try {
      await updateOwnerOrderStatus(orderId, "DELIVERED");
      await loadAllData();
    } catch (error) {
      console.log("COMPLETE ORDER ERROR:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await clearRestaurantProfile();
      await deleteToken();
      router.replace("/login");
    } catch (error) {
      console.log("OWNER LOGOUT ERROR:", error);
      router.replace("/login");
    }
  };

  const restaurantName =
    restaurantProfile?.restaurantName ||
    (restaurantProfile as any)?.name ||
    "Restaurant";

  const openingHours =
    restaurantProfile?.openingTime ||
    (restaurantProfile as any)?.openingHours ||
    "Mon-Sun: 9:10 AM - 9:00 PM";

  const cuisineType = restaurantProfile?.cuisineType || "Multi Cuisine";

  const ownerEmail =
    restaurantProfile?.email ||
    (restaurantProfile as any)?.contactInformation?.email ||
    "owner@example.com";

  const ownerMobile =
    restaurantProfile?.mobile ||
    (restaurantProfile as any)?.contactInformation?.mobile ||
    "+8801XXXXXXXXX";

  const restaurantImage =
    restaurantProfile?.image ||
    ((restaurantProfile as any)?.images &&
    (restaurantProfile as any)?.images.length > 0
      ? (restaurantProfile as any)?.images[0]
      : "");

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable
            style={styles.menuBtn}
            onPress={() => setShowSideMenu(true)}
          >
            <Ionicons name="menu" size={24} color="#20263a" />
          </Pressable>

          <View style={styles.locationWrap}>
            <Text style={styles.locationLabel}>{restaurantName}</Text>

            <Pressable
              style={styles.locationRow}
              onPress={() => setShowRestaurantDetails((prev) => !prev)}
            >
              <Text style={styles.locationTitle}>{restaurantName}</Text>
              <Ionicons
                name={showRestaurantDetails ? "chevron-up" : "chevron-down"}
                size={18}
                color="#20263a"
              />
            </Pressable>

            <Text style={styles.locationSub}>{openingHours}</Text>

            {showRestaurantDetails ? (
              <View style={styles.restaurantDetailsCard}>
                <Text style={styles.restaurantDetailLabel}>Restaurant</Text>
                <Text style={styles.restaurantDetailValue}>{restaurantName}</Text>

                <Text style={styles.restaurantDetailLabel}>Opening Hours</Text>
                <Text style={styles.restaurantDetailValue}>{openingHours}</Text>

                <Text style={styles.restaurantDetailLabel}>Cuisine</Text>
                <Text style={styles.restaurantDetailValue}>{cuisineType}</Text>

                <Text style={styles.restaurantDetailLabel}>Email</Text>
                <Text style={styles.restaurantDetailValue}>{ownerEmail}</Text>

                <Text style={styles.restaurantDetailLabel}>Mobile</Text>
                <Text style={styles.restaurantDetailValue}>{ownerMobile}</Text>
              </View>
            ) : null}
          </View>

          <Pressable
            style={styles.avatar}
            onPress={() => router.push("/owner/(tabs)/profile")}
          >
            {restaurantImage ? (
              <Image
                source={{ uri: restaurantImage }}
                style={styles.avatarImage}
              />
            ) : null}
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {loading ? "--" : String(runningOrders).padStart(2, "0")}
            </Text>
            <Text style={styles.statLabel}>RUNNING ORDERS</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {loading ? "--" : String(orderRequests).padStart(2, "0")}
            </Text>
            <Text style={styles.statLabel}>ORDER REQUEST</Text>
          </View>
        </View>

        <View style={styles.revenueCard}>
          <View style={styles.revenueTop}>
            <View>
              <Text style={styles.revenueTitle}>Total Revenue</Text>
              <Text style={styles.revenueAmount}>
                ৳{loading ? "0" : totalRevenue.toLocaleString()}
              </Text>
            </View>

            <View style={styles.rightTopWrap}>
              <Pressable
                style={styles.rangeBtn}
                onPress={() => setShowRangeMenu((prev) => !prev)}
              >
                <Text style={styles.rangeBtnText}>
                  {range === "daily"
                    ? "Daily"
                    : range === "weekly"
                    ? "Weekly"
                    : "Monthly"}
                </Text>
                <Ionicons name="chevron-down" size={18} color="#6b7280" />
              </Pressable>

              {showRangeMenu ? (
                <View style={styles.rangeMenu}>
                  <Pressable
                    style={styles.rangeItem}
                    onPress={() => {
                      setRange("daily");
                      setShowRangeMenu(false);
                    }}
                  >
                    <Text style={styles.rangeItemText}>Daily</Text>
                  </Pressable>

                  <Pressable
                    style={styles.rangeItem}
                    onPress={() => {
                      setRange("weekly");
                      setShowRangeMenu(false);
                    }}
                  >
                    <Text style={styles.rangeItemText}>Weekly</Text>
                  </Pressable>

                  <Pressable
                    style={styles.rangeItem}
                    onPress={() => {
                      setRange("monthly");
                      setShowRangeMenu(false);
                    }}
                  >
                    <Text style={styles.rangeItemText}>Monthly</Text>
                  </Pressable>
                </View>
              ) : null}

              <Pressable onPress={loadAllData}>
                <Text style={styles.detailsText}>Refresh</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.chartWrap}>
            <View style={styles.yAxis}>
              {[maxValue, maxValue * 0.75, maxValue * 0.5, maxValue * 0.25, 0].map(
                (item, index) => (
                  <Text key={index} style={styles.axisText}>
                    {Math.round(item)}
                  </Text>
                )
              )}
            </View>

            <View style={styles.chartArea}>
              <View style={styles.barRow}>
                {chartData.values.map((value, index) => {
                  const height = Math.max(
                    (value / maxValue) * 220,
                    value > 0 ? 18 : 6
                  );

                  return (
                    <View key={index} style={styles.barItem}>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { height }]} />
                        <View style={[styles.dot, { bottom: height - 8 }]} />
                      </View>
                    </View>
                  );
                })}
              </View>

              <View style={styles.xAxis}>
                {chartData.labels.map((label, index) => (
                  <Text key={index} style={styles.xAxisText}>
                    {label}
                  </Text>
                ))}
              </View>
            </View>
          </View>
        </View>

        <View style={styles.reviewCard}>
          <View style={styles.reviewTop}>
            <Text style={styles.reviewTitle}>New Order Requests</Text>
            <Pressable onPress={loadAllData}>
              <Text style={styles.seeAllText}>Refresh</Text>
            </Pressable>
          </View>

          {pendingOrdersPreview.length === 0 ? (
            <Text style={styles.emptySmallText}>No pending orders</Text>
          ) : (
            pendingOrdersPreview.map((order) => (
              <View key={String(order.id)} style={styles.pendingOrderCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.pendingOrderTitle}>Order #{order.id}</Text>
                  <Text style={styles.pendingOrderSub}>
                    {order.items
                      ?.map(
                        (item) =>
                          `${item.quantity || 1}x ${item.food?.name || "Food"}`
                      )
                      .join(", ") || "Items not found"}
                  </Text>
                </View>

                <View style={styles.pendingBtnWrap}>
                  <Pressable
                    style={styles.acceptBtn}
                    onPress={() => handleAcceptOrder(order.id)}
                  >
                    <Text style={styles.acceptBtnText}>Accept</Text>
                  </Pressable>

                  <Pressable
                    style={styles.completeBtn}
                    onPress={() => handleCompleteOrder(order.id)}
                  >
                    <Text style={styles.completeBtnText}>Deliver</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.bottomCard}>
          <View style={styles.reviewTop}>
            <Text style={styles.reviewTitle}>Reviews</Text>
            <Pressable onPress={() => router.push("/owner/reviews")}>
              <Text style={styles.seeAllText}>See All Reviews</Text>
            </Pressable>
          </View>

          <View style={styles.reviewRow}>
            <Ionicons name="star" size={34} color="#ff7a1a" />
            <Text style={styles.reviewScore}>
              {averageRating ? averageRating.toFixed(1) : "0.0"}
            </Text>
            <Text style={styles.reviewCount}>
              Total {reviews.length} Reviews
            </Text>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      <Modal
        transparent
        visible={showSideMenu}
        animationType="fade"
        onRequestClose={() => setShowSideMenu(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.overlayArea}
            onPress={() => setShowSideMenu(false)}
          />
          <View style={styles.sideMenu}>
            <Text style={styles.sideMenuTitle}>Menu</Text>

            <Pressable
              style={styles.sideMenuItem}
              onPress={() => {
                setShowSideMenu(false);
                router.push("/owner/setup-restaurant");
              }}
            >
              <Ionicons name="person-outline" size={20} color="#ff9f6e" />
              <Text style={styles.sideMenuText}>Personal Info</Text>
            </Pressable>

            <Pressable
              style={styles.sideMenuItem}
              onPress={() => {
                setShowSideMenu(false);
                router.push("/profile/settings");
              }}
            >
              <Ionicons name="settings-outline" size={20} color="#7c83fd" />
              <Text style={styles.sideMenuText}>Settings</Text>
            </Pressable>

            <Pressable
              style={styles.sideMenuItem}
              onPress={() => {
                setShowSideMenu(false);
                router.push("/owner/withdraw-history");
              }}
            >
              <MaterialCommunityIcons
                name="cash-fast"
                size={20}
                color="#ff9f6e"
              />
              <Text style={styles.sideMenuText}>Withdrawal History</Text>
            </Pressable>

            <Pressable
              style={styles.sideMenuItem}
              onPress={() => {
                setShowSideMenu(false);
                router.push("/owner/(tabs)/orders");
              }}
            >
              <MaterialCommunityIcons
                name="clipboard-text-outline"
                size={20}
                color="#58d5f7"
              />
              <Text style={styles.sideMenuText}>Number of Orders</Text>
            </Pressable>

            <Pressable
              style={styles.sideMenuItem}
              onPress={() => {
                setShowSideMenu(false);
                router.push("/owner/reviews");
              }}
            >
              <Ionicons name="star-outline" size={20} color="#58d5f7" />
              <Text style={styles.sideMenuText}>User Reviews</Text>
            </Pressable>

            <Pressable
              style={styles.sideMenuItem}
              onPress={async () => {
                setShowSideMenu(false);
                await handleLogout();
              }}
            >
              <Ionicons name="log-out-outline" size={20} color="#ef4444" />
              <Text style={styles.sideMenuText}>Log Out</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 24,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  menuBtn: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
  },
  locationWrap: {
    flex: 1,
    marginHorizontal: 14,
  },
  locationLabel: {
    color: "#ff7a1a",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 1,
  },
  locationRow: {
    marginTop: 4,
    flexDirection: "row",
    alignItems: "center",
  },
  locationTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#20263a",
    marginRight: 4,
  },
  locationSub: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: "600",
    color: "#8b90a1",
  },
  restaurantDetailsCard: {
    marginTop: 12,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#eceff3",
  },
  restaurantDetailLabel: {
    fontSize: 12,
    color: "#9ca3af",
    fontWeight: "800",
    marginTop: 6,
  },
  restaurantDetailValue: {
    fontSize: 14,
    color: "#20263a",
    fontWeight: "700",
    marginTop: 2,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#b9c4d4",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  statsRow: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 28,
    paddingVertical: 28,
    paddingHorizontal: 18,
  },
  statValue: {
    fontSize: 58,
    fontWeight: "900",
    color: "#2c3348",
    lineHeight: 62,
  },
  statLabel: {
    marginTop: 20,
    fontSize: 16,
    fontWeight: "800",
    color: "#8d93a3",
    letterSpacing: 1,
  },
  revenueCard: {
    backgroundColor: "#fff",
    borderRadius: 30,
    padding: 18,
    marginBottom: 18,
  },
  revenueTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  revenueTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2c3348",
  },
  revenueAmount: {
    marginTop: 4,
    fontSize: 42,
    fontWeight: "900",
    color: "#20263a",
  },
  rightTopWrap: {
    alignItems: "flex-end",
    position: "relative",
  },
  rangeBtn: {
    minWidth: 110,
    height: 48,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#e3e5ea",
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rangeBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#6b7280",
  },
  rangeMenu: {
    position: "absolute",
    top: 54,
    right: 0,
    width: 130,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
    zIndex: 99,
  },
  rangeItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  rangeItemText: {
    color: "#20263a",
    fontSize: 15,
    fontWeight: "700",
  },
  detailsText: {
    marginTop: 20,
    color: "#ff7a1a",
    fontSize: 16,
    fontWeight: "800",
    textDecorationLine: "underline",
  },
  chartWrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    width: "100%",
  },
  yAxis: {
    width: 42,
    height: 260,
    justifyContent: "space-between",
    paddingBottom: 26,
  },
  axisText: {
    color: "#a0a6b5",
    fontSize: 12,
    fontWeight: "600",
  },
  chartArea: {
    flex: 1,
  },
  barRow: {
    height: 220,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 8,
  },
  barItem: {
    flex: 1,
    alignItems: "center",
  },
  barTrack: {
    width: 26,
    height: 220,
    justifyContent: "flex-end",
    alignItems: "center",
    position: "relative",
  },
  barFill: {
    width: 10,
    borderRadius: 10,
    backgroundColor: "rgba(255,122,26,0.22)",
  },
  dot: {
    position: "absolute",
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#ff7a1a",
  },
  xAxis: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  xAxisText: {
    flex: 1,
    textAlign: "center",
    color: "#a0a6b5",
    fontSize: 11,
    fontWeight: "700",
  },
  reviewCard: {
    backgroundColor: "#fff",
    borderRadius: 28,
    padding: 18,
    marginBottom: 18,
  },
  reviewTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reviewTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#20263a",
  },
  seeAllText: {
    color: "#ff7a1a",
    fontSize: 16,
    fontWeight: "800",
    textDecorationLine: "underline",
  },
  reviewRow: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "center",
  },
  reviewScore: {
    marginLeft: 10,
    color: "#ff7a1a",
    fontSize: 20,
    fontWeight: "900",
  },
  reviewCount: {
    marginLeft: 14,
    color: "#2f3142",
    fontSize: 18,
    fontWeight: "500",
  },
  bottomCard: {
    backgroundColor: "#fff",
    borderRadius: 28,
    padding: 18,
  },
  emptySmallText: {
    marginTop: 16,
    color: "#8b90a1",
    fontSize: 14,
    fontWeight: "600",
  },
  pendingOrderCard: {
    marginTop: 14,
    padding: 14,
    borderRadius: 18,
    backgroundColor: "#f8fafc",
  },
  pendingOrderTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#20263a",
  },
  pendingOrderSub: {
    marginTop: 6,
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 20,
  },
  pendingBtnWrap: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  acceptBtn: {
    backgroundColor: "#ff7a1a",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  acceptBtnText: {
    color: "#fff",
    fontWeight: "800",
  },
  completeBtn: {
    backgroundColor: "#10b981",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  completeBtnText: {
    color: "#fff",
    fontWeight: "800",
  },
  modalOverlay: {
    flex: 1,
    flexDirection: "row",
  },
  overlayArea: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.18)",
  },
  sideMenu: {
    width: 270,
    backgroundColor: "#fff",
    paddingTop: 60,
    paddingHorizontal: 18,
  },
  sideMenuTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#20263a",
    marginBottom: 20,
  },
  sideMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    marginBottom: 8,
    borderRadius: 14,
    paddingHorizontal: 12,
    backgroundColor: "#f8fafc",
  },
  sideMenuText: {
    marginLeft: 12,
    fontSize: 15,
    fontWeight: "700",
    color: "#20263a",
  },
});