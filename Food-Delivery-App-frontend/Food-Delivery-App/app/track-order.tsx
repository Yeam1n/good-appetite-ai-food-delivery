import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type OrderStatus =
  | "pending"
  | "accepted"
  | "hold"
  | "on_the_way"
  | "delivered"
  | "cancelled";

export default function TrackOrderScreen() {
  const params = useLocalSearchParams<{
    orderId?: string;
    invoice?: string;
    restaurantName?: string;
    eta?: string;
    status?: string;
  }>();

  const orderId = typeof params.orderId === "string" ? params.orderId : "";

  const invoice =
    typeof params.invoice === "string" && params.invoice
      ? params.invoice
      : orderId || "#388958";

  const restaurantName =
    typeof params.restaurantName === "string" && params.restaurantName
      ? params.restaurantName
      : "Restaurant";

  const normalizedStatus = useMemo<OrderStatus>(() => {
    const raw =
      typeof params.status === "string" ? params.status.toLowerCase() : "";

    if (
      raw.includes("pending") ||
      raw.includes("placed") ||
      raw.includes("created")
    ) {
      return "pending";
    }

    if (raw.includes("accepted") || raw.includes("confirm")) {
      return "accepted";
    }

    if (raw.includes("hold")) {
      return "hold";
    }

    if (
      raw.includes("way") ||
      raw.includes("delivery") ||
      raw.includes("shipped")
    ) {
      return "on_the_way";
    }

    if (raw.includes("delivered") || raw.includes("completed")) {
      return "delivered";
    }

    if (raw.includes("cancel") || raw.includes("rejected")) {
      return "cancelled";
    }

    return "pending";
  }, [params.status]);

  const statusTitle = useMemo(() => {
    if (normalizedStatus === "pending") return "Waiting for restaurant";
    if (normalizedStatus === "accepted") return "Order accepted";
    if (normalizedStatus === "hold") return "Order on hold";
    if (normalizedStatus === "on_the_way") return "Order on the way";
    if (normalizedStatus === "delivered") return "Order delivered";
    if (normalizedStatus === "cancelled") return "Order cancelled";
    return "Track Order";
  }, [normalizedStatus]);

  const statusDescription = useMemo(() => {
    if (normalizedStatus === "pending") {
      return "Your order has been placed and is waiting for restaurant confirmation.";
    }
    if (normalizedStatus === "accepted") {
      return "The restaurant accepted your order and is preparing your food.";
    }
    if (normalizedStatus === "hold") {
      return "Your order is temporarily on hold. Please wait for another update.";
    }
    if (normalizedStatus === "on_the_way") {
      return "Your rider is heading to your delivery address.";
    }
    if (normalizedStatus === "delivered") {
      return "Your order has been delivered successfully.";
    }
    if (normalizedStatus === "cancelled") {
      return "This order was cancelled by the restaurant.";
    }
    return "";
  }, [normalizedStatus]);

  const etaText = useMemo(() => {
    if (typeof params.eta === "string" && params.eta) return params.eta;
    if (normalizedStatus === "pending") return "Awaiting confirmation";
    if (normalizedStatus === "accepted") return "20-30 mins";
    if (normalizedStatus === "hold") return "Temporarily paused";
    if (normalizedStatus === "on_the_way") return "10-15 mins";
    if (normalizedStatus === "delivered") return "Delivered";
    if (normalizedStatus === "cancelled") return "Cancelled";
    return "Unknown";
  }, [params.eta, normalizedStatus]);

  const statusColor = useMemo(() => {
    if (normalizedStatus === "pending") return "#f59e0b";
    if (normalizedStatus === "accepted") return "#10b981";
    if (normalizedStatus === "hold") return "#f59e0b";
    if (normalizedStatus === "on_the_way") return "#2563eb";
    if (normalizedStatus === "delivered") return "#16a34a";
    if (normalizedStatus === "cancelled") return "#ef4444";
    return "#ff7a1a";
  }, [normalizedStatus]);

  const progressStep = useMemo(() => {
    if (normalizedStatus === "pending") return 1;
    if (normalizedStatus === "accepted") return 2;
    if (normalizedStatus === "hold") return 2;
    if (normalizedStatus === "on_the_way") return 3;
    if (normalizedStatus === "delivered") return 4;
    if (normalizedStatus === "cancelled") return 0;
    return 1;
  }, [normalizedStatus]);

  const handleOpenChat = () => {
    if (!orderId) return;

    router.push({
      pathname: "/delivery-chat",
      params: {
        orderId,
        courierName: restaurantName,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color="#111827" />
          </Pressable>

          <Text style={styles.title}>Track Order</Text>

          <View style={{ width: 44 }} />
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroIconWrap}>
              <MaterialCommunityIcons
                name={
                  normalizedStatus === "delivered"
                    ? "check-decagram"
                    : normalizedStatus === "cancelled"
                    ? "close-octagon"
                    : "motorbike"
                }
                size={28}
                color="#fff"
              />
            </View>

            <View style={styles.heroTextWrap}>
              <Text style={styles.heroTitle}>{statusTitle}</Text>
              <Text style={styles.heroSubtitle}>{restaurantName}</Text>
            </View>
          </View>

          <View style={styles.etaBadge}>
            <Ionicons name="time-outline" size={16} color={statusColor} />
            <Text style={[styles.etaBadgeText, { color: statusColor }]}>
              {etaText}
            </Text>
          </View>
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.sectionLabel}>ORDER PROGRESS</Text>

          {normalizedStatus === "cancelled" ? (
            <View style={styles.cancelBox}>
              <Ionicons name="close-circle" size={20} color="#ef4444" />
              <Text style={styles.cancelText}>
                This order has been cancelled.
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.stepRow}>
                <View
                  style={[
                    styles.stepCircle,
                    progressStep >= 1 && styles.stepCircleActive,
                  ]}
                >
                  <Ionicons name="receipt-outline" size={18} color="#fff" />
                </View>
                <View style={styles.stepTextWrap}>
                  <Text style={styles.stepTitle}>Order placed</Text>
                  <Text style={styles.stepSub}>
                    Your order has been received successfully.
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.stepLine,
                  progressStep >= 2 && styles.stepLineActive,
                ]}
              />

              <View style={styles.stepRow}>
                <View
                  style={[
                    styles.stepCircle,
                    progressStep >= 2 && styles.stepCircleActive,
                  ]}
                >
                  <Ionicons name="restaurant-outline" size={18} color="#fff" />
                </View>
                <View style={styles.stepTextWrap}>
                  <Text style={styles.stepTitle}>Restaurant processing</Text>
                  <Text style={styles.stepSub}>
                    The restaurant is preparing your food.
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.stepLine,
                  progressStep >= 3 && styles.stepLineActive,
                ]}
              />

              <View style={styles.stepRow}>
                <View
                  style={[
                    styles.stepCircle,
                    progressStep >= 3 && styles.stepCircleActive,
                  ]}
                >
                  <MaterialCommunityIcons
                    name="motorbike"
                    size={18}
                    color="#fff"
                  />
                </View>
                <View style={styles.stepTextWrap}>
                  <Text style={styles.stepTitle}>On the way</Text>
                  <Text style={styles.stepSub}>
                    Your rider is on the way to your location.
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.stepLine,
                  progressStep >= 4 && styles.stepLineActive,
                ]}
              />

              <View style={styles.stepRow}>
                <View
                  style={[
                    styles.stepCircle,
                    progressStep >= 4 && styles.stepCircleDelivered,
                  ]}
                >
                  <Ionicons name="checkmark" size={18} color="#fff" />
                </View>
                <View style={styles.stepTextWrap}>
                  <Text style={styles.stepTitle}>Delivered</Text>
                  <Text style={styles.stepSub}>
                    Your order will be marked complete after delivery.
                  </Text>
                </View>
              </View>
            </>
          )}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.label}>ORDER ID</Text>
          <Text style={styles.value}>{invoice}</Text>

          <Text style={styles.label}>Restaurant</Text>
          <Text style={styles.subValue}>{restaurantName}</Text>

          <Text style={styles.label}>Current Status</Text>
          <Text style={[styles.statusValue, { color: statusColor }]}>
            {statusTitle}
          </Text>

          <Text style={styles.label}>Details</Text>
          <Text style={styles.subValue}>{statusDescription}</Text>

          <Text style={styles.label}>Estimated Arrival</Text>
          <Text style={[styles.eta, { color: statusColor }]}>{etaText}</Text>
        </View>

        <Pressable
          style={[styles.messageBtn, !orderId && styles.disabledBtn]}
          onPress={handleOpenChat}
          disabled={!orderId}
        >
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={18}
            color="#111827"
          />
          <Text style={styles.messageBtnText}>Message Restaurant</Text>
        </Pressable>

        <Pressable
          style={styles.homeBtn}
          onPress={() => router.replace("/(tabs)/home")}
        >
          <Text style={styles.homeBtnText}>Back to Home</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 32,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
  },
  heroCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroIconWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
  },
  heroTextWrap: {
    marginLeft: 14,
    flex: 1,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#111827",
  },
  heroSubtitle: {
    marginTop: 4,
    fontSize: 14,
    color: "#6b7280",
    fontWeight: "600",
  },
  etaBadge: {
    marginTop: 16,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eff6ff",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  etaBadgeText: {
    marginLeft: 6,
    fontSize: 13,
    fontWeight: "800",
  },
  progressCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 12,
    color: "#9ca3af",
    fontWeight: "800",
    marginBottom: 14,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  stepCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
  },
  stepCircleActive: {
    backgroundColor: "#2563eb",
  },
  stepCircleDelivered: {
    backgroundColor: "#16a34a",
  },
  stepTextWrap: {
    marginLeft: 12,
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },
  stepSub: {
    marginTop: 4,
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 20,
  },
  stepLine: {
    width: 2,
    height: 28,
    backgroundColor: "#e5e7eb",
    marginLeft: 18,
    marginVertical: 8,
  },
  stepLineActive: {
    backgroundColor: "#93c5fd",
  },
  cancelBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fef2f2",
    borderRadius: 14,
    padding: 12,
  },
  cancelText: {
    marginLeft: 8,
    color: "#b91c1c",
    fontSize: 14,
    fontWeight: "700",
  },
  infoCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    color: "#9ca3af",
    fontWeight: "700",
    marginTop: 8,
  },
  value: {
    fontSize: 22,
    fontWeight: "900",
    color: "#111827",
    marginTop: 4,
  },
  subValue: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
    marginTop: 4,
    lineHeight: 24,
  },
  statusValue: {
    fontSize: 18,
    fontWeight: "900",
    marginTop: 4,
  },
  eta: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 4,
  },
  messageBtn: {
    height: 54,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    marginBottom: 12,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  messageBtnText: {
    marginLeft: 8,
    color: "#111827",
    fontSize: 15,
    fontWeight: "800",
  },
  homeBtn: {
    height: 58,
    borderRadius: 18,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
  },
  homeBtnText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
  },
});