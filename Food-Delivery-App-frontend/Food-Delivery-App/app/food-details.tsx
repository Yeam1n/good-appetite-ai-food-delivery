import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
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
import { addToCartAPI } from "../lib/services/cartService";
import { getFoodById } from "../lib/services/foodService";
import { FoodItem, useRestaurant } from "../store/RestaurantContext";
import { restaurants } from "./data/restaurants";

type DisplayIngredient = {
  id: string;
  name: string;
  iconName?: string;
};

type DisplayFood = {
  id: string;
  name: string;
  price: number;
  description: string;
  image?: string | any;
  mealType: string;
  orderType: string;
  rating?: number;
  reviewCount?: number;
  ingredients: DisplayIngredient[];
  restaurantName: string;
};

export default function FoodDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { foods } = useRestaurant();

  const [qty, setQty] = useState(1);
  const [backendFood, setBackendFood] = useState<any | null>(null);
  const [loadingFood, setLoadingFood] = useState(true);

  useEffect(() => {
    const loadFood = async () => {
      if (!id) return;

      try {
        setLoadingFood(true);
        const data = await getFoodById(id);
        setBackendFood(data);
      } catch (error) {
        console.log("GET FOOD BY ID ERROR:", error);
        setBackendFood(null);
      } finally {
        setLoadingFood(false);
      }
    };

    loadFood();
  }, [id]);

  const dynamicFood = useMemo(() => {
    return (
      foods.find((item: FoodItem) => String(item.id) === String(id)) ?? null
    );
  }, [foods, id]);

  const staticFood = useMemo(() => {
    for (const restaurant of restaurants) {
      const found = restaurant.menu.find(
        (item) => String(item.id) === String(id)
      );
      if (found) {
        return {
          id: found.id,
          name: found.name,
          price: found.price,
          description: `${found.name} from ${found.restaurantName}`,
          image: found.image,
          mealType: "Any",
          orderType: "delivery",
          rating: 4.9,
          reviewCount: 10,
          ingredients: [] as DisplayIngredient[],
          restaurantName: found.restaurantName,
        } as DisplayFood;
      }
    }
    return null;
  }, [id]);

  const food = useMemo<DisplayFood | null>(() => {
    if (backendFood) {
      return {
        id: String(backendFood.id),
        name: backendFood.name,
        price: Number(backendFood.price ?? 0),
        description: backendFood.description || "Food details available.",
        image:
          backendFood.images && backendFood.images.length > 0
            ? backendFood.images[0]
            : undefined,
        mealType: backendFood.vegetarian ? "Veg" : "Non-Veg",
        orderType: "delivery",
        rating: 4.9,
        reviewCount: 10,
        ingredients: Array.isArray(backendFood.ingredients)
          ? backendFood.ingredients.map((item: any, index: number) => ({
            id: String(item?.id ?? index),
            name: item?.name || "Ingredient",
            iconName: "nutrition-outline",
          }))
          : [],
        restaurantName: backendFood.restaurant?.name || "Restaurant",
      };
    }

    if (dynamicFood) {
      return {
        id: dynamicFood.id,
        name: dynamicFood.name,
        price: dynamicFood.price,
        description: dynamicFood.description,
        image: dynamicFood.image,
        mealType: dynamicFood.mealType,
        orderType: dynamicFood.orderType,
        rating: dynamicFood.rating,
        reviewCount: dynamicFood.reviewCount,
        ingredients: dynamicFood.ingredients || [],
        restaurantName: "Restaurant",
      };
    }

    if (staticFood) {
      return staticFood;
    }

    return null;
  }, [backendFood, dynamicFood, staticFood]);

  if (!food && !loadingFood) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.notFoundWrap}>
          <Text style={styles.notFoundText}>Food not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const increaseQty = () => setQty((prev) => prev + 1);
  const decreaseQty = () => setQty((prev) => (prev > 1 ? prev - 1 : 1));

  const handleAddToCart = async () => {
    if (!food) return;

    try {
      await addToCartAPI({
        menuItemId: Number(food.id),
        quantity: qty,
        ingredients: [],
        specialInstructions: "",
      });

      router.push("/cart");
    } catch (error) {
      console.log("ADD TO CART ERROR:", error);
    }
  };
  const renderFoodImage = () => {
    if (!food?.image) {
      return (
        <View style={styles.heroPlaceholder}>
          <Ionicons name="restaurant-outline" size={44} color="#6b7280" />
        </View>
      );
    }

    if (typeof food.image === "string") {
      return <Image source={{ uri: food.image }} style={styles.heroImg} />;
    }

    return <Image source={food.image} style={styles.heroImg} />;
  };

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

          <TouchableOpacity style={styles.topBtn}>
            <Ionicons name="heart-outline" size={22} color="#20263a" />
          </TouchableOpacity>
        </View>

        {loadingFood && !food ? (
          <View style={styles.heroPlaceholder}>
            <Text style={styles.loadingText}>Loading food details...</Text>
          </View>
        ) : (
          renderFoodImage()
        )}

        {food ? (
          <>
            <View style={styles.detailsCard}>
              <View style={styles.namePriceRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.foodName}>{food.name}</Text>
                  <Text style={styles.foodMeta}>
                    {food.mealType} •{" "}
                    {food.orderType === "pickup" ? "Pick Up" : "Delivery"}
                  </Text>
                </View>

                <Text style={styles.price}>৳{food.price}</Text>
              </View>

              <View style={styles.ratingRow}>
                <Ionicons name="star" size={16} color="#ff7a1a" />
                <Text style={styles.ratingText}>
                  {food.rating ?? 4.9} ({food.reviewCount ?? 10} Reviews)
                </Text>
              </View>

              <Text style={styles.sectionTitle}>Details</Text>
              <Text style={styles.description}>{food.description}</Text>

              <Text style={styles.sectionTitle}>Ingredients</Text>
              <View style={styles.ingredientsWrap}>
                {food.ingredients.length > 0 ? (
                  food.ingredients.map((item) => (
                    <View key={item.id} style={styles.ingredientChip}>
                      <Ionicons
                        name={(item.iconName as any) || "nutrition-outline"}
                        size={14}
                        color="#ff7a1a"
                      />
                      <Text style={styles.ingredientText}>{item.name}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.noIngredientText}>
                    No ingredients added
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.bottomCard}>
              <View style={styles.qtyRow}>
                <Text style={styles.bottomPrice}>৳{food.price * qty}</Text>

                <View style={styles.qtyControl}>
                  <Pressable style={styles.qtyBtn} onPress={decreaseQty}>
                    <Ionicons name="remove" size={18} color="#fff" />
                  </Pressable>

                  <Text style={styles.qtyText}>{qty}</Text>

                  <Pressable style={styles.qtyBtn} onPress={increaseQty}>
                    <Ionicons name="add" size={18} color="#fff" />
                  </Pressable>
                </View>
              </View>

              <TouchableOpacity
                style={styles.addCartBtn}
                onPress={handleAddToCart}
              >
                <Text style={styles.addCartText}>ADD TO CART</Text>
              </TouchableOpacity>
            </View>
          </>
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
  heroImg: {
    width: "100%",
    height: 240,
    borderRadius: 30,
    backgroundColor: "#a8b6c8",
  },
  heroPlaceholder: {
    width: "100%",
    height: 240,
    borderRadius: 30,
    backgroundColor: "#d7dee8",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6b7280",
  },
  detailsCard: {
    marginTop: 18,
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 18,
  },
  namePriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  foodName: {
    fontSize: 22,
    fontWeight: "900",
    color: "#20263a",
  },
  foodMeta: {
    marginTop: 6,
    fontSize: 14,
    color: "#8b90a1",
    fontWeight: "600",
  },
  price: {
    fontSize: 24,
    fontWeight: "900",
    color: "#20263a",
    marginLeft: 12,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  ratingText: {
    marginLeft: 6,
    color: "#6b7280",
    fontWeight: "600",
    fontSize: 14,
  },
  sectionTitle: {
    marginTop: 18,
    fontSize: 16,
    fontWeight: "800",
    color: "#20263a",
  },
  description: {
    marginTop: 8,
    color: "#6b7280",
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "500",
  },
  ingredientsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 10,
  },
  ingredientChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff2ea",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  ingredientText: {
    marginLeft: 6,
    color: "#ff7a1a",
    fontSize: 13,
    fontWeight: "700",
  },
  noIngredientText: {
    marginTop: 8,
    color: "#9ca3af",
    fontSize: 14,
    fontWeight: "500",
  },
  bottomCard: {
    marginTop: 18,
    backgroundColor: "#eef2f6",
    borderRadius: 24,
    padding: 18,
  },
  qtyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bottomPrice: {
    fontSize: 28,
    fontWeight: "900",
    color: "#20263a",
  },
  qtyControl: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#20263a",
    borderRadius: 24,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#3b4052",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
    marginHorizontal: 16,
  },
  addCartBtn: {
    marginTop: 18,
    height: 58,
    borderRadius: 16,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  addCartText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
  },
  notFoundWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notFoundText: {
    fontSize: 18,
    color: "#6b7280",
    fontWeight: "700",
  },
});