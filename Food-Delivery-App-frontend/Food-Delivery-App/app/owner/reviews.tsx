import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getRestaurantReviews } from "../../lib/services/reviewService";
import { useRestaurantOwner } from "../../store/RestaurantOwnerContext";

type ReviewItem = {
  id?: number | string;
  rating?: number;
  comment?: string;
  customer?: {
    fullName?: string;
  };
  user?: {
    fullName?: string;
  };
};

export default function OwnerReviewsScreen() {
  const { restaurantProfile } = useRestaurantOwner();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  const restaurantId = useMemo(() => {
    return (
      (restaurantProfile as any)?.id ||
      (restaurantProfile as any)?.restaurantId ||
      (restaurantProfile as any)?.restaurant?.id ||
      null
    );
  }, [restaurantProfile]);

  useEffect(() => {
    const loadReviews = async () => {
      if (!restaurantId) {
        setReviews([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await getRestaurantReviews(Number(restaurantId));
        setReviews(Array.isArray(data) ? data : []);
      } catch (error) {
        console.log("GET OWNER REVIEWS ERROR:", error);
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };

    loadReviews();
  }, [restaurantId]);

  const averageRating = useMemo(() => {
    if (!reviews.length) return 0;

    const total = reviews.reduce(
      (sum, item) => sum + Number(item?.rating || 0),
      0
    );

    return total / reviews.length;
  }, [reviews]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={22} color="#20263a" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>User Reviews</Text>

          <View style={{ width: 44 }} />
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Average Rating</Text>
          <Text style={styles.summaryValue}>
            {averageRating ? averageRating.toFixed(1) : "0.0"} ⭐
          </Text>
          <Text style={styles.summarySub}>{reviews.length} total reviews</Text>
        </View>

        {loading ? (
          <View style={styles.emptyCard}>
            <ActivityIndicator size="small" color="#ff7a1a" />
            <Text style={styles.emptyText}>Loading reviews...</Text>
          </View>
        ) : reviews.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No reviews found</Text>
          </View>
        ) : (
          reviews.map((item, index) => {
            const reviewerName =
              item?.customer?.fullName ||
              item?.user?.fullName ||
              "Customer";

            return (
              <View key={String(item?.id ?? index)} style={styles.reviewCard}>
                <View style={styles.reviewTop}>
                  <Text style={styles.userName}>{reviewerName}</Text>

                  <View style={styles.ratingRow}>
                    <Ionicons name="star" size={14} color="#ff7a1a" />
                    <Text style={styles.ratingText}>
                      {Number(item?.rating || 0).toFixed(1)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.reviewType}>Restaurant Review</Text>
                <Text style={styles.commentText}>
                  {item?.comment || "No comment"}
                </Text>
              </View>
            );
          })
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
    paddingBottom: 60,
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
  headerTitle: {
    flex: 1,
    marginLeft: 14,
    fontSize: 20,
    fontWeight: "700",
    color: "#20263a",
  },
  summaryCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
  },
  summaryTitle: {
    fontSize: 14,
    color: "#6b7280",
    fontWeight: "700",
  },
  summaryValue: {
    marginTop: 6,
    fontSize: 30,
    fontWeight: "900",
    color: "#20263a",
  },
  summarySub: {
    marginTop: 4,
    fontSize: 13,
    color: "#8b90a1",
    fontWeight: "600",
  },
  reviewCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
  },
  reviewTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  userName: {
    fontSize: 16,
    fontWeight: "800",
    color: "#20263a",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: "700",
    color: "#ff7a1a",
  },
  reviewType: {
    marginTop: 8,
    fontSize: 14,
    color: "#6b7280",
    fontWeight: "700",
  },
  commentText: {
    marginTop: 8,
    fontSize: 14,
    color: "#4b5563",
    lineHeight: 22,
    fontWeight: "500",
  },
  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 22,
    alignItems: "center",
  },
  emptyText: {
    marginTop: 10,
    color: "#8b90a1",
    fontSize: 15,
    fontWeight: "600",
  },
});