import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo } from "react";
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FoodItem, useRestaurant } from "../../store/RestaurantContext";

export default function OwnerFoodDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { foods } = useRestaurant();

  const food = useMemo(() => {
    return foods.find((item: FoodItem) => item.id === id) ?? foods[0];
  }, [foods, id]);

  if (!food) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>Food not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <TouchableOpacity style={styles.topBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color="#20263a" />
          </TouchableOpacity>

          <Text style={styles.topTitle}>Food Details</Text>

          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/owner/edit-food" as any,
                params: { id: food.id },
              })
            }
          >
            <Text style={styles.editText}>EDIT</Text>
          </TouchableOpacity>
        </View>

        {food.image ? (
          <Image source={{ uri: food.image }} style={styles.heroImg} />
        ) : (
          <View style={styles.heroPlaceholder} />
        )}

        <View style={styles.heroBottomTags}>
          <View style={styles.tagPill}>
            <Text style={styles.tagText}>{food.mealType}</Text>
          </View>

          <View style={styles.dotWrap}>
            <View style={styles.dot} />
            <View style={styles.dot} />
            <View style={[styles.dot, styles.dotActive]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>

          <View style={styles.tagPill}>
            <Text style={styles.tagText}>
              {food.orderType === "pickup" ? "Pick Up" : "Delivery"}
            </Text>
          </View>
        </View>

        <View style={styles.nameRow}>
          <Text style={styles.foodName}>{food.name}</Text>
          <Text style={styles.priceText}>৳{food.price}</Text>
        </View>

        <View style={styles.subRow}>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color="#a0a6b7" />
            <Text style={styles.locationText}>Restaurant Item</Text>
          </View>

          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#ff7a1a" />
            <Text style={styles.ratingText}>{food.rating ?? 4.9}</Text>
            <Text style={styles.reviewText}>
              ({food.reviewCount ?? 10} Reviews)
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>INGREDIENTS</Text>
        <View style={styles.ingredientsGrid}>
          {food.ingredients.length > 0 ? (
            food.ingredients.map((item) => (
              <View key={item.id} style={styles.ingredientItem}>
                <View style={styles.ingredientCircle}>
                  <Ionicons
                    name={(item.iconName as any) || "nutrition-outline"}
                    size={22}
                    color="#ff7a1a"
                  />
                </View>
                <Text style={styles.ingredientName}>{item.name}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.noIngredientText}>No ingredients added</Text>
          )}
        </View>

        <View style={styles.divider} />

        <Text style={styles.descriptionTitle}>Description</Text>
        <Text style={styles.descriptionText}>{food.description}</Text>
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
    padding: 18,
    paddingBottom: 120,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  topBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#20263a",
  },
  editText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#ff7a1a",
  },
  heroImg: {
    width: "100%",
    height: 210,
    borderRadius: 28,
    backgroundColor: "#a8b6c8",
  },
  heroPlaceholder: {
    width: "100%",
    height: 210,
    borderRadius: 28,
    backgroundColor: "#a8b6c8",
  },
  heroBottomTags: {
    marginTop: -42,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tagPill: {
    backgroundColor: "#eef2f6",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 14,
    color: "#4b5563",
    fontWeight: "600",
  },
  dotWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#d1d5db",
  },
  dotActive: {
    width: 20,
    borderRadius: 5,
    backgroundColor: "#ffffff",
  },
  nameRow: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  foodName: {
    flex: 1,
    fontSize: 18,
    fontWeight: "800",
    color: "#20263a",
    marginRight: 12,
  },
  priceText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#20263a",
  },
  subRow: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  locationText: {
    color: "#a0a6b7",
    fontSize: 14,
    fontWeight: "500",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    color: "#ff7a1a",
    fontWeight: "700",
    fontSize: 14,
  },
  reviewText: {
    color: "#b0b4bd",
    fontSize: 14,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2f3443",
    letterSpacing: 1,
    marginBottom: 14,
  },
  ingredientsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 18,
  },
  ingredientItem: {
    width: "17%",
    minWidth: 58,
    alignItems: "center",
  },
  ingredientCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#fff2ea",
    alignItems: "center",
    justifyContent: "center",
  },
  ingredientName: {
    marginTop: 8,
    textAlign: "center",
    fontSize: 12,
    color: "#8b90a1",
    fontWeight: "500",
  },
  noIngredientText: {
    color: "#8b90a1",
    fontSize: 14,
    fontWeight: "500",
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#2f3443",
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 24,
    color: "#6b7280",
    fontWeight: "500",
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    color: "#6b7280",
    fontSize: 18,
    fontWeight: "700",
  },
});
