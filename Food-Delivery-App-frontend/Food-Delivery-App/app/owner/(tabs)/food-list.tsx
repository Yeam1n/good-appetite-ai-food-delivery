import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getFoodsByRestaurantId } from "../../../lib/services/foodService";
import { getOwnerRestaurantAnyStatus } from "../../../lib/services/ownerStatusService";

type FilterType = "All" | "Breakfast" | "Lunch" | "Dinner";

type OwnerRestaurant = {
  id: number | string;
  name?: string;
  status?: string;
};

type BackendFoodItem = {
  id: number | string;
  name?: string;
  description?: string;
  price?: number;
  images?: string[];
  available?: boolean;
  vegetarian?: boolean;
  seasonal?: boolean;
  foodCategory?: {
    id?: number | string;
    name?: string;
  };
};

type DisplayFoodItem = {
  id: string;
  name: string;
  price: number;
  image?: string;
  mealType: "Breakfast" | "Lunch" | "Dinner";
  orderType: "pickup" | "delivery";
  rating: number;
  reviewCount: number;
  available: boolean;
};

export default function FoodListScreen() {
  const [selectedFilter, setSelectedFilter] = useState<FilterType>("All");
  const [ownerRestaurant, setOwnerRestaurant] = useState<OwnerRestaurant | null>(
    null
  );
  const [foods, setFoods] = useState<DisplayFoodItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOwnerFoods = useCallback(async () => {
    setLoading(true);

    try {
      const restaurant = await getOwnerRestaurantAnyStatus();
      console.log("OWNER RESTAURANT:", restaurant);

      setOwnerRestaurant(restaurant || null);

      if (!restaurant?.id) {
        setFoods([]);
        return;
      }

      try {
        const backendFoods = await getFoodsByRestaurantId(restaurant.id);
        console.log("OWNER FOOD LIST:", backendFoods);

        const mappedFoods: DisplayFoodItem[] = Array.isArray(backendFoods)
          ? backendFoods
            .filter((item: BackendFoodItem) => item.available !== false)
            .map((item: BackendFoodItem) => ({
              id: String(item.id),
              name: item.name || "Food Item",
              price: Number(item.price ?? 0),
              image:
                item.images && item.images.length > 0
                  ? item.images[0]
                  : undefined,
              mealType:
                item.foodCategory?.name === "Breakfast" ||
                  item.foodCategory?.name === "Lunch" ||
                  item.foodCategory?.name === "Dinner"
                  ? (item.foodCategory.name as "Breakfast" | "Lunch" | "Dinner")
                  : "Breakfast",
              orderType: "delivery",
              rating: 4.9,
              reviewCount: 10,
              available: item.available ?? true,
            }))
          : [];
        setFoods(mappedFoods);
      } catch (foodError) {
        console.log("GET OWNER FOOD LIST ERROR:", foodError);
        setFoods([]);
      }
    } catch (restaurantError) {
      console.log("GET OWNER RESTAURANT ERROR:", restaurantError);
      setOwnerRestaurant(null);
      setFoods([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadOwnerFoods();
    }, [loadOwnerFoods])
  );

  const filteredFoods = useMemo(() => {
    if (selectedFilter === "All") return foods;
    return foods.filter((item) => item.mealType === selectedFilter);
  }, [foods, selectedFilter]);

  const filters: FilterType[] = ["All", "Breakfast", "Lunch", "Dinner"];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={22} color="#20263a" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>My Food List</Text>

          <View style={{ width: 44 }} />
        </View>

        <View style={styles.restaurantInfoWrap}>
          <Text style={styles.restaurantInfoLabel}>Restaurant</Text>
          <Text style={styles.restaurantInfoValue}>
            {ownerRestaurant?.name || "No restaurant found"}
          </Text>
        </View>

        <View style={styles.filterRow}>
          {filters.map((item) => {
            const active = selectedFilter === item;
            return (
              <Pressable
                key={item}
                style={styles.filterBtn}
                onPress={() => setSelectedFilter(item)}
              >
                <Text
                  style={[styles.filterText, active && styles.filterTextActive]}
                >
                  {item}
                </Text>
                {active ? <View style={styles.activeLine} /> : null}
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.totalText}>
          {loading
            ? "Loading items..."
            : `Total ${String(filteredFoods.length).padStart(2, "0")} items`}
        </Text>

        {!loading &&
          filteredFoods.map((item) => (
            <Pressable
              key={item.id}
              style={styles.foodCard}
              onPress={() =>
                router.push({
                  pathname: "/owner/food-details" as any,
                  params: { id: item.id },
                })
              }
            >
              <View style={styles.imageWrap}>
                {item.image ? (
                  <Image source={{ uri: item.image }} style={styles.foodImage} />
                ) : (
                  <View style={styles.foodImagePlaceholder} />
                )}
              </View>

              <View style={styles.foodInfo}>
                <View style={styles.nameRow}>
                  <Text style={styles.foodName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Ionicons
                    name="ellipsis-horizontal"
                    size={18}
                    color="#20263a"
                  />
                </View>

                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.mealType}</Text>
                </View>

                <View style={styles.reviewRow}>
                  <Ionicons name="star" size={14} color="#ff7a1a" />
                  <Text style={styles.ratingText}>{item.rating}</Text>
                  <Text style={styles.reviewText}>
                    ({item.reviewCount} Review)
                  </Text>
                </View>
              </View>

              <View style={styles.priceWrap}>
                <Text style={styles.priceText}>৳{item.price}</Text>
                <Text style={styles.pickupText}>
                  {item.orderType === "pickup" ? "Pick UP" : "Delivery"}
                </Text>
              </View>
            </Pressable>
          ))}

        {!loading && filteredFoods.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No food found in this section</Text>
          </View>
        ) : null}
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
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    paddingTop: 16,
    paddingBottom: 130,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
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
    fontSize: 28,
    fontWeight: "700",
    color: "#20263a",
  },
  restaurantInfoWrap: {
    paddingHorizontal: 18,
    marginBottom: 10,
  },
  restaurantInfoLabel: {
    fontSize: 12,
    color: "#9ca3af",
    fontWeight: "600",
  },
  restaurantInfoValue: {
    marginTop: 4,
    fontSize: 16,
    color: "#20263a",
    fontWeight: "800",
  },
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    marginBottom: 18,
  },
  filterBtn: {
    paddingBottom: 12,
    alignItems: "center",
    minWidth: 70,
  },
  filterText: {
    fontSize: 16,
    color: "#20263a",
    fontWeight: "500",
  },
  filterTextActive: {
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
  totalText: {
    paddingHorizontal: 18,
    fontSize: 16,
    color: "#9ca3af",
    fontWeight: "500",
    marginBottom: 14,
  },
  foodCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    marginBottom: 18,
  },
  imageWrap: {
    marginRight: 12,
  },
  foodImage: {
    width: 100,
    height: 100,
    borderRadius: 22,
  },
  foodImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 22,
    backgroundColor: "#a8b6c8",
  },
  foodInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  foodName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "800",
    color: "#20263a",
    marginRight: 6,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#fde7d8",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 8,
  },
  badgeText: {
    color: "#ff7a1a",
    fontSize: 14,
    fontWeight: "600",
  },
  reviewRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  ratingText: {
    color: "#ff7a1a",
    fontWeight: "700",
    marginLeft: 6,
    fontSize: 14,
  },
  reviewText: {
    color: "#b0b4bd",
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "500",
  },
  priceWrap: {
    alignItems: "flex-end",
    marginLeft: 10,
  },
  priceText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#20263a",
  },
  pickupText: {
    marginTop: 18,
    fontSize: 14,
    color: "#b0b4bd",
    fontWeight: "500",
  },
  emptyCard: {
    marginHorizontal: 18,
    marginTop: 20,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
  },
  emptyText: {
    color: "#8b90a1",
    fontSize: 15,
    fontWeight: "600",
  },
});