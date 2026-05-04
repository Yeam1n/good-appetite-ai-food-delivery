import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  approveRestaurantByAdmin,
  getApprovedRestaurants,
  getPendingRestaurants,
  getRejectedRestaurants,
  logoutSuperAdmin,
  rejectRestaurantByAdmin,
} from "../../lib/services/superAdminService";

type FilterType = "pending" | "approved" | "rejected";

type BackendRestaurant = {
  id: number | string;
  name?: string;
  description?: string;
  cuisineType?: string;
  openingHours?: string;
  status?: string;
  owner?: {
    id?: number | string;
    fullName?: string;
    email?: string;
  };
  address?: {
    streetAddress?: string;
    city?: string;
    country?: string;
  };
  contactInformation?: {
    email?: string;
    mobile?: string;
    twitter?: string;
    instagram?: string;
  };
};

export default function SuperAdminDashboardScreen() {
  const [filter, setFilter] = useState<FilterType>("pending");
  const [restaurants, setRestaurants] = useState<BackendRestaurant[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRestaurants = async (selectedFilter: FilterType) => {
    try {
      setLoading(true);

      let data: BackendRestaurant[] = [];

      if (selectedFilter === "pending") {
        const res = await getPendingRestaurants();
        data = Array.isArray(res) ? res : [];
      } else if (selectedFilter === "approved") {
        const res = await getApprovedRestaurants();
        data = Array.isArray(res) ? res : [];
      } else {
        const res = await getRejectedRestaurants();
        data = Array.isArray(res) ? res : [];
      }

      setRestaurants(data);
    } catch (error) {
      console.log("LOAD RESTAURANTS ERROR:", error);
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurants(filter);
  }, [filter]);

  const handleApprove = async (id: number | string) => {
    try {
      await approveRestaurantByAdmin(id);
      Alert.alert("Success", "Restaurant approved successfully");
      await loadRestaurants(filter);
    } catch (error: any) {
      console.log("APPROVE RESTAURANT ERROR:", error);
      Alert.alert("Failed", error?.message || "Restaurant approval failed");
    }
  };

  const handleReject = async (id: number | string) => {
    try {
      await rejectRestaurantByAdmin(id);
      Alert.alert("Success", "Restaurant rejected successfully");
      await loadRestaurants(filter);
    } catch (error: any) {
      console.log("REJECT RESTAURANT ERROR:", error);
      Alert.alert("Failed", error?.message || "Restaurant rejection failed");
    }
  };

  const handleLogout = async () => {
    await logoutSuperAdmin();
    router.replace("/login");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Super Admin Dashboard</Text>

        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#ff7a1a" />
        </Pressable>
      </View>

      <View style={styles.tabRow}>
        <Pressable
          style={[styles.tabBtn, filter === "pending" && styles.tabBtnActive]}
          onPress={() => setFilter("pending")}
        >
          <Text
            style={[
              styles.tabText,
              filter === "pending" && styles.tabTextActive,
            ]}
          >
            Pending
          </Text>
        </Pressable>

        <Pressable
          style={[styles.tabBtn, filter === "approved" && styles.tabBtnActive]}
          onPress={() => setFilter("approved")}
        >
          <Text
            style={[
              styles.tabText,
              filter === "approved" && styles.tabTextActive,
            ]}
          >
            Approved
          </Text>
        </Pressable>

        <Pressable
          style={[styles.tabBtn, filter === "rejected" && styles.tabBtnActive]}
          onPress={() => setFilter("rejected")}
        >
          <Text
            style={[
              styles.tabText,
              filter === "rejected" && styles.tabTextActive,
            ]}
          >
            Rejected
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {loading ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>Loading restaurants...</Text>
          </View>
        ) : restaurants.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Ionicons name="storefront-outline" size={56} color="#c7ccd6" />
            <Text style={styles.emptyTitle}>No restaurants found</Text>
          </View>
        ) : (
          restaurants.map((item) => (
            <View key={String(item.id)} style={styles.card}>
              <Text style={styles.restaurantName}>{item.name || "Restaurant"}</Text>
              <Text style={styles.meta}>
                Owner: {item.owner?.fullName || "Owner not found"}
              </Text>
              <Text style={styles.meta}>
                Cuisine: {item.cuisineType || "Not added"}
              </Text>
              <Text style={styles.meta}>
                Email: {item.contactInformation?.email || item.owner?.email || "Not added"}
              </Text>
              <Text style={styles.meta}>
                Phone: {item.contactInformation?.mobile || "Not added"}
              </Text>
              <Text style={styles.meta}>
                Address: {item.address?.streetAddress || "Not added"}
                {item.address?.city ? `, ${item.address.city}` : ""}
                {item.address?.country ? `, ${item.address.country}` : ""}
              </Text>
              <Text style={styles.meta}>
                Opening: {item.openingHours || "Not added"}
              </Text>
              <Text style={styles.meta}>
                Status: {(item.status || "").toUpperCase()}
              </Text>

              {filter === "pending" ? (
                <View style={styles.actionRow}>
                  <Pressable
                    style={[styles.actionBtn, styles.approveBtn]}
                    onPress={() => handleApprove(item.id)}
                  >
                    <Text style={styles.approveBtnText}>Approve</Text>
                  </Pressable>

                  <Pressable
                    style={[styles.actionBtn, styles.rejectBtn]}
                    onPress={() => handleReject(item.id)}
                  >
                    <Text style={styles.rejectBtnText}>Reject</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ))
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  header: {
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#20263a",
  },
  logoutBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#fff4eb",
    alignItems: "center",
    justifyContent: "center",
  },
  tabRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  tabBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  tabBtnActive: {
    backgroundColor: "#ff7a1a",
  },
  tabText: {
    color: "#20263a",
    fontWeight: "800",
  },
  tabTextActive: {
    color: "#fff",
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
  },
  restaurantName: {
    fontSize: 20,
    fontWeight: "900",
    color: "#20263a",
    marginBottom: 8,
  },
  meta: {
    fontSize: 14,
    color: "#6b7280",
    lineHeight: 22,
    fontWeight: "500",
  },
  actionRow: {
    marginTop: 14,
    flexDirection: "row",
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  approveBtn: {
    backgroundColor: "#10b981",
  },
  approveBtnText: {
    color: "#fff",
    fontWeight: "800",
  },
  rejectBtn: {
    backgroundColor: "#feeff0",
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  rejectBtnText: {
    color: "#ef4444",
    fontWeight: "800",
  },
  emptyWrap: {
    marginTop: 100,
    alignItems: "center",
  },
  emptyTitle: {
    marginTop: 14,
    fontSize: 20,
    fontWeight: "800",
    color: "#20263a",
  },
});