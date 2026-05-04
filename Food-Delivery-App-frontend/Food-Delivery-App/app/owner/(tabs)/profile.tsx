import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect, router } from "expo-router";
import React, { useCallback, useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { deleteToken } from "../../../lib/storage";
import { useOrder } from "../../../store/OrderContext";
import { useRestaurantOwner } from "../../../store/RestaurantOwnerContext";
import { useWithdraw } from "../../../store/WithdrawContext";

export default function OwnerProfileScreen() {
  const {
    restaurantProfile,
    reloadRestaurantProfile,
    clearRestaurantProfile,
  } = useRestaurantOwner();
  const { orders } = useOrder();
  const { availableBalance, refreshWithdrawBalance } = useWithdraw();

  useFocusEffect(
    useCallback(() => {
      refreshWithdrawBalance();
      reloadRestaurantProfile();
    }, [refreshWithdrawBalance, reloadRestaurantProfile])
  );

  const normalizedProfile = useMemo(() => {
    if (!restaurantProfile) return null;

    return {
      id: restaurantProfile?.id,
      ownerName:
        restaurantProfile?.ownerName ||
        (restaurantProfile as any)?.address?.fullName ||
        "Restaurant Owner",
      email:
        restaurantProfile?.email ||
        (restaurantProfile as any)?.contactInformation?.email ||
        "owner@example.com",
      mobile:
        restaurantProfile?.mobile ||
        (restaurantProfile as any)?.contactInformation?.mobile ||
        "+8801XXXXXXXXX",
      restaurantName:
        restaurantProfile?.restaurantName ||
        (restaurantProfile as any)?.name ||
        "Restaurant",
      cuisineType: restaurantProfile?.cuisineType || "Multi Cuisine",
      streetAddress:
        restaurantProfile?.streetAddress ||
        (restaurantProfile as any)?.address?.streetAddress ||
        "Restaurant Address",
      city:
        restaurantProfile?.city ||
        (restaurantProfile as any)?.address?.city ||
        "City",
      country:
        restaurantProfile?.country ||
        (restaurantProfile as any)?.address?.country ||
        "Bangladesh",
      openingTime:
        restaurantProfile?.openingTime ||
        (restaurantProfile as any)?.openingHours ||
        "Mon-Sun: 9:10 AM - 9:00 PM",
      description:
        restaurantProfile?.description || "No restaurant description added yet.",
      twitter:
        restaurantProfile?.twitter ||
        (restaurantProfile as any)?.contactInformation?.twitter ||
        "Not added",
      instagram:
        restaurantProfile?.instagram ||
        (restaurantProfile as any)?.contactInformation?.instagram ||
        "Not added",
      status: (restaurantProfile as any)?.status || null,
    };
  }, [restaurantProfile]);

  const hasRestaurant = !!normalizedProfile?.id;

  const ownerName = normalizedProfile?.ownerName || "Restaurant Owner";
  const email = normalizedProfile?.email || "owner@example.com";
  const mobile = normalizedProfile?.mobile || "+8801XXXXXXXXX";
  const restaurantName = normalizedProfile?.restaurantName || "Restaurant";
  const cuisineType = normalizedProfile?.cuisineType || "Multi Cuisine";
  const addressLine = normalizedProfile?.streetAddress || "Restaurant Address";
  const cityCountry = `${normalizedProfile?.city || "City"}, ${
    normalizedProfile?.country || "Bangladesh"
  }`;
  const openingHours =
    normalizedProfile?.openingTime || "Mon-Sun: 9:10 AM - 9:00 PM";
  const description =
    normalizedProfile?.description || "No restaurant description added yet.";
  const twitter = normalizedProfile?.twitter || "Not added";
  const instagram = normalizedProfile?.instagram || "Not added";

  const totalOrders = orders.length;

  const deliveredOrders = orders.filter((order: any) => {
    const status = String(order?.status || order?.orderStatus || "").toUpperCase();

    return (
      status === "DELIVERED" ||
      status === "COMPLETED" ||
      status === "SUCCESS"
    );
  }).length;

  const rawStatus = normalizedProfile?.status
    ? String(normalizedProfile.status).toUpperCase()
    : null;

  const approvalStatus =
    rawStatus === "PENDING_APPROVAL" || rawStatus === "PENDING"
      ? "pending_approval"
      : rawStatus === "APPROVED"
      ? "approved"
      : rawStatus === "REJECTED"
      ? "rejected"
      : null;

  const approvalTitle =
    approvalStatus === "pending_approval"
      ? "Pending Admin Approval"
      : approvalStatus === "approved"
      ? "Restaurant Approved"
      : approvalStatus === "rejected"
      ? "Restaurant Rejected"
      : "Restaurant Not Created";

  const approvalMessage =
    approvalStatus === "pending_approval"
      ? "Your restaurant request has been submitted and is waiting for super admin review."
      : approvalStatus === "approved"
      ? "Your restaurant is approved and now visible to customers."
      : approvalStatus === "rejected"
      ? "Your restaurant request was rejected. Update the information and submit again."
      : "Create your restaurant profile to send it for super admin review.";

  const approvalColor =
    approvalStatus === "pending_approval"
      ? "#f59e0b"
      : approvalStatus === "approved"
      ? "#10b981"
      : approvalStatus === "rejected"
      ? "#ef4444"
      : "#8b90a1";

  const approvalBg =
    approvalStatus === "pending_approval"
      ? "#fff7e8"
      : approvalStatus === "approved"
      ? "#ecfdf3"
      : approvalStatus === "rejected"
      ? "#feeff0"
      : "#f3f5f8";

  const approvalBorder =
    approvalStatus === "pending_approval"
      ? "#fbd38d"
      : approvalStatus === "approved"
      ? "#b7ebc9"
      : approvalStatus === "rejected"
      ? "#fecaca"
      : "#e5e7eb";

  const handleLogout = async () => {
    try {
      await clearRestaurantProfile();
      await deleteToken();
      router.replace("/login");
    } catch (error) {
      console.log("OWNER PROFILE LOGOUT ERROR:", error);
      router.replace("/login");
    }
  };

  const MenuRow = ({
    icon,
    title,
    value,
    onPress,
  }: {
    icon: React.ReactNode;
    title: string;
    value?: string;
    onPress?: () => void;
  }) => (
    <Pressable style={styles.menuRow} onPress={onPress}>
      <View style={styles.menuLeft}>
        <View style={styles.menuIconWrap}>{icon}</View>
        <Text style={styles.menuText}>{title}</Text>
      </View>

      <View style={styles.menuRight}>
        {value ? <Text style={styles.menuValue}>{value}</Text> : null}
        <Ionicons name="chevron-forward" size={22} color="#9ca3af" />
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topCard}>
          <View style={styles.headerRow}>
            <Pressable style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={24} color="#20263a" />
            </Pressable>

            <Text style={styles.headerTitle}>My Profile</Text>
          </View>

          {hasRestaurant ? (
            <>
              <Text style={styles.balanceLabel}>Available Balance</Text>
              <Text style={styles.balanceAmount}>
                ৳{availableBalance.toFixed(2)}
              </Text>

              <Pressable style={styles.withdrawBtn} disabled>
                <View style={styles.withdrawBtnContent}>
                  <Text style={styles.withdrawBtnText}>Withdraw</Text>
                  <View style={styles.withdrawBadge}>
                    <Text style={styles.withdrawBadgeText}>Coming soon</Text>
                  </View>
                </View>
              </Pressable>
            </>
          ) : null}
        </View>

        <View
          style={[
            styles.statusCard,
            {
              backgroundColor: approvalBg,
              borderColor: approvalBorder,
            },
          ]}
        >
          <View style={styles.statusTopRow}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: approvalColor,
                },
              ]}
            />
            <Text style={[styles.statusTitle, { color: approvalColor }]}>
              {approvalTitle}
            </Text>
          </View>

          <Text style={styles.statusMessage}>{approvalMessage}</Text>
        </View>

        <View style={styles.menuCard}>
          <MenuRow
            title="Personal Info"
            icon={<Ionicons name="person-outline" size={22} color="#ff9f6e" />}
            onPress={() => router.push("/owner/setup-restaurant")}
          />

          <View style={styles.divider} />

          <MenuRow
            title="Settings"
            icon={
              <Ionicons name="settings-outline" size={22} color="#7c83fd" />
            }
            onPress={() => router.push("/profile/settings")}
          />
        </View>

        {hasRestaurant ? (
          <>
            <View style={styles.menuCard}>
              <MenuRow
                title="Withdrawal History"
                icon={
                  <MaterialCommunityIcons
                    name="cash-fast"
                    size={22}
                    color="#ff9f6e"
                  />
                }
                onPress={() => router.push("/owner/withdraw-history")}
              />

              <View style={styles.divider} />

              <MenuRow
                title="Number of Orders"
                value={`${totalOrders}`}
                icon={
                  <MaterialCommunityIcons
                    name="clipboard-text-outline"
                    size={22}
                    color="#58d5f7"
                  />
                }
                onPress={() => router.push("/owner/(tabs)/orders")}
              />
            </View>

            <View style={styles.menuCard}>
              <MenuRow
                title="User Reviews"
                icon={<Ionicons name="star-outline" size={22} color="#58d5f7" />}
                onPress={() => router.push("/owner/reviews")}
              />
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.cardTitle}>Owner Information</Text>
              <Text style={styles.infoText}>Name: {ownerName}</Text>
              <Text style={styles.infoText}>Email: {email}</Text>
              <Text style={styles.infoText}>Phone: {mobile}</Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.cardTitle}>Restaurant Information</Text>
              <Text style={styles.infoText}>Restaurant: {restaurantName}</Text>
              <Text style={styles.infoText}>Cuisine: {cuisineType}</Text>
              <Text style={styles.infoText}>Address: {addressLine}</Text>
              <Text style={styles.infoText}>{cityCountry}</Text>
              <Text style={styles.infoText}>Opening Hours: {openingHours}</Text>
              <Text style={styles.infoText}>Description: {description}</Text>
              <Text style={styles.infoText}>Twitter: {twitter}</Text>
              <Text style={styles.infoText}>Instagram: {instagram}</Text>
              <Text style={styles.infoText}>
                Delivered Orders: {deliveredOrders}
              </Text>
            </View>
          </>
        ) : null}

        <Pressable
          style={styles.editBtn}
          onPress={() => router.push("/owner/setup-restaurant")}
        >
          <Ionicons name="create-outline" size={18} color="#ff9f6e" />
          <Text style={styles.editBtnText}>
            {hasRestaurant ? "Edit Restaurant Info" : "Create Restaurant Info"}
          </Text>
        </Pressable>

        <View style={styles.menuCard}>
          <MenuRow
            title="Log Out"
            icon={<Ionicons name="log-out-outline" size={22} color="#ef4444" />}
            onPress={handleLogout}
          />
        </View>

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
  container: {
    paddingBottom: 24,
  },
  topCard: {
    backgroundColor: "#ff7a1a",
    borderBottomLeftRadius: 42,
    borderBottomRightRadius: 42,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 36,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  backBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
  },
  balanceLabel: {
    marginTop: 28,
    textAlign: "center",
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
  balanceAmount: {
    marginTop: 10,
    textAlign: "center",
    color: "#fff",
    fontSize: 46,
    fontWeight: "900",
  },
  withdrawBtn: {
    marginTop: 22,
    alignSelf: "center",
    minWidth: 210,
    height: 52,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  withdrawBtnContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  withdrawBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  withdrawBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
  },
  withdrawBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "800",
  },
  statusCard: {
    marginTop: 16,
    marginHorizontal: 18,
    borderRadius: 20,
    borderWidth: 1.2,
    padding: 16,
  },
  statusTopRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  statusTitle: {
    fontSize: 17,
    fontWeight: "900",
  },
  statusMessage: {
    marginTop: 10,
    color: "#6b7280",
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "600",
  },
  menuCard: {
    marginTop: 16,
    marginHorizontal: 18,
    backgroundColor: "#fff",
    borderRadius: 26,
    paddingVertical: 6,
    overflow: "hidden",
  },
  menuRow: {
    minHeight: 66,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#f7f7f7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  menuText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2f3142",
  },
  menuRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  menuValue: {
    marginRight: 8,
    color: "#8b90a1",
    fontSize: 15,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#f0f2f5",
    marginLeft: 72,
  },
  infoCard: {
    marginTop: 16,
    marginHorizontal: 18,
    backgroundColor: "#fff",
    borderRadius: 26,
    padding: 18,
  },
  cardTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: "#20263a",
    marginBottom: 12,
  },
  infoText: {
    fontSize: 16,
    lineHeight: 29,
    color: "#6b7280",
    fontWeight: "600",
  },
  editBtn: {
    marginTop: 16,
    marginHorizontal: 18,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#fff4eb",
    borderWidth: 1,
    borderColor: "#ffd9bf",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  editBtnText: {
    color: "#ff9f6e",
    fontSize: 16,
    fontWeight: "900",
  },
});