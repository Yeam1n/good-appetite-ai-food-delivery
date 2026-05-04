import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useCart } from "../../context/CartContext";
import { getFoodsByRestaurantId } from "../../lib/services/foodService";
import { getRestaurantById } from "../../lib/services/restaurantService";
import { FoodItem, useRestaurant } from "../../store/RestaurantContext";
import { restaurants } from "../data/restaurants";

type DisplayMenuItem = {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  image?: string | any;
  available: boolean;
  mealType: string;
  orderType: string;
  rating?: number;
  reviewCount?: number;
};

type BackendRestaurant = {
  id: number | string;
  name: string;
  description?: string;
  cuisineType?: string;
  openingHours?: string;
  images?: string[];
  open?: boolean;
};

export default function RestaurantViewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [backendRestaurant, setBackendRestaurant] =
    useState<BackendRestaurant | null>(null);
  const [loadingRestaurant, setLoadingRestaurant] = useState(true);
  const [backendFoods, setBackendFoods] = useState<any[]>([]);
  const [loadingFoods, setLoadingFoods] = useState(true);

  const { foods } = useRestaurant();
  const { addToCart } = useCart();

  useEffect(() => {
    const loadRestaurant = async () => {
      if (!id) return;

      try {
        setLoadingRestaurant(true);
        const data = await getRestaurantById(id);
        setBackendRestaurant(data);
      } catch (error) {
        console.log("GET RESTAURANT BY ID ERROR:", error);
        setBackendRestaurant(null);
      } finally {
        setLoadingRestaurant(false);
      }
    };

    loadRestaurant();
  }, [id]);

  useEffect(() => {
    const loadFoods = async () => {
      if (!id) return;

      try {
        setLoadingFoods(true);
        const data = await getFoodsByRestaurantId(id);
        setBackendFoods(Array.isArray(data) ? data : []);
      } catch (error) {
        console.log("GET FOODS BY RESTAURANT ERROR:", error);
        setBackendFoods([]);
      } finally {
        setLoadingFoods(false);
      }
    };

    loadFoods();
  }, [id]);

  const staticRestaurant = useMemo(() => {
    return restaurants.find((item) => String(item.id) === String(id)) ?? null;
  }, [id]);

  const restaurant = useMemo(() => {
    if (backendRestaurant) {
      return {
        id: backendRestaurant.id,
        name: backendRestaurant.name,
        rating: 4.5,
        delivery: "Delivery Available",
        time: backendRestaurant.openingHours || "Open",
        image:
          backendRestaurant.images &&
          backendRestaurant.images.length > 0 &&
          backendRestaurant.images[0]
            ? { uri: backendRestaurant.images[0] }
            : require("../../assets/images/food_1.png"),
        description:
          backendRestaurant.description || "Restaurant details available.",
        foods: [backendRestaurant.cuisineType || "Restaurant"],
        categories: [backendRestaurant.cuisineType || "General"],
        menu: [],
      };
    }

    return (
      staticRestaurant ?? {
        id: "fallback",
        name: "Restaurant",
        rating: 4.5,
        delivery: "Delivery Available",
        time: "Open",
        image: require("../../assets/images/food_1.png"),
        description: "Restaurant details not found.",
        foods: ["Food"],
        categories: ["General"],
        menu: [],
      }
    );
  }, [backendRestaurant, staticRestaurant]);

  const ownerFoods = useMemo(() => {
    return foods.filter(
      (item: FoodItem) =>
        item.available && String(item.restaurantId) === String(restaurant.id)
    );
  }, [foods, restaurant.id]);

  const staticMenuFoods = useMemo<DisplayMenuItem[]>(() => {
    if (!staticRestaurant?.menu?.length) return [];

    return staticRestaurant.menu.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      category: item.category,
      description: `${item.name} from ${item.restaurantName}`,
      image: item.image,
      available: true,
      mealType: "Any",
      orderType: "delivery",
      rating: 4.9,
      reviewCount: 10,
    }));
  }, [staticRestaurant]);

  const combinedFoods = useMemo<DisplayMenuItem[]>(() => {
    if (backendFoods.length > 0) {
      return backendFoods.map((item: any) => ({
        id: String(item.id),
        name: item.name,
        price: Number(item.price ?? 0),
        category: item.foodCategory?.name || "General",
        description: item.description || "Food item",
        image:
          item.images && item.images.length > 0 ? item.images[0] : undefined,
        available: item.available ?? true,
        mealType: item.vegetarian ? "Veg" : "Non-Veg",
        orderType: "delivery",
        rating: 4.9,
        reviewCount: 10,
      }));
    }

    if (ownerFoods.length > 0) {
      return ownerFoods.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        category: item.category,
        description: item.description,
        image: item.image,
        available: item.available,
        mealType: item.mealType,
        orderType: item.orderType,
        rating: item.rating,
        reviewCount: item.reviewCount,
      }));
    }

    return staticMenuFoods;
  }, [backendFoods, ownerFoods, staticMenuFoods]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(combinedFoods.map((i) => i.category)));
    return ["All", ...unique];
  }, [combinedFoods]);

  const filteredMenu = useMemo(() => {
    if (selectedCategory === "All") return combinedFoods;
    return combinedFoods.filter((item) => item.category === selectedCategory);
  }, [combinedFoods, selectedCategory]);

  const handleAddToCart = async (item: DisplayMenuItem) => {
    try {
      await addToCart({
        id: item.id,
        name: item.name,
        price: item.price,
        image:
          typeof item.image === "string"
            ? { uri: item.image }
            : item.image
            ? item.image
            : undefined,
        restaurantName: restaurant.name,
      });

      Alert.alert("Success", `${item.name} added to cart`);
    } catch (error: any) {
      console.log("ADD TO CART FROM MENU ERROR:", error);
      Alert.alert("Failed", error?.message || "Could not add item to cart");
    }
  };

  const renderFoodImage = (image: string | any) => {
    if (!image) {
      return (
        <View style={styles.menuImgPlaceholder}>
          <Ionicons name="restaurant-outline" size={28} color="#6b7280" />
        </View>
      );
    }

    if (typeof image === "string") {
      return <Image source={{ uri: image }} style={styles.menuImg} />;
    }

    return <Image source={image} style={styles.menuImg} />;
  };

  return (
    <View style={styles.safe}>
      <FlatList
        data={filteredMenu}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.container}
        columnWrapperStyle={
          filteredMenu.length > 1 ? styles.menuRow : undefined
        }
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <View style={styles.topRow}>
              <Pressable style={styles.topBtn} onPress={() => router.back()}>
                <Ionicons name="chevron-back" size={22} color="#111827" />
              </Pressable>

              <Text style={styles.topTitle}>Restaurant View</Text>

              <Pressable style={styles.topBtn}>
                <Ionicons
                  name="ellipsis-horizontal"
                  size={22}
                  color="#111827"
                />
              </Pressable>
            </View>

            <Image source={restaurant.image} style={styles.heroImg} />

            <Text style={styles.resName}>{restaurant.name}</Text>
            <Text style={styles.desc}>
              {loadingRestaurant
                ? "Loading restaurant details..."
                : restaurant.description}
            </Text>

            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Ionicons name="star-outline" size={18} color="#ff7a1a" />
                <Text style={styles.metaText}>{restaurant.rating}</Text>
              </View>

              <View style={styles.metaItem}>
                <Ionicons name="bicycle-outline" size={18} color="#ff7a1a" />
                <Text style={styles.metaText}>{restaurant.delivery}</Text>
              </View>

              <View style={styles.metaItem}>
                <Ionicons name="time-outline" size={18} color="#ff7a1a" />
                <Text style={styles.metaText}>{restaurant.time}</Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryScroll}
            >
              {categories.map((cat) => {
                const active = cat === selectedCategory;
                return (
                  <Pressable
                    key={cat}
                    style={[styles.catBtn, active && styles.catBtnActive]}
                    onPress={() => setSelectedCategory(cat)}
                  >
                    <Text
                      style={[styles.catText, active && styles.catTextActive]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={styles.menuTitle}>
              {selectedCategory} ({filteredMenu.length})
            </Text>
          </>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.menuCard}
            onPress={() =>
              router.push({
                pathname: "/food-details",
                params: { id: item.id },
              })
            }
          >
            {renderFoodImage(item.image)}

            <Text style={styles.menuName} numberOfLines={1}>
              {item.name}
            </Text>

            <Text style={styles.menuSub} numberOfLines={1}>
              {item.mealType} •{" "}
              {item.orderType === "pickup" ? "Pick Up" : "Delivery"}
            </Text>

            <Text style={styles.menuDesc} numberOfLines={2}>
              {item.description}
            </Text>

            <View style={styles.ratingRow}>
              <Ionicons name="star" size={14} color="#ff7a1a" />
              <Text style={styles.ratingText}>
                {item.rating ?? 4.9} ({item.reviewCount ?? 10})
              </Text>
            </View>

            <View style={styles.menuBottom}>
              <Text style={styles.price}>৳{item.price}</Text>

              <Pressable
                style={styles.addBtn}
                onPress={async (e) => {
                  e.stopPropagation();
                  await handleAddToCart(item);
                }}
              >
                <Ionicons name="add" size={18} color="#fff" />
              </Pressable>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              {loadingFoods
                ? "Loading food items..."
                : "No food items available yet"}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  container: {
    padding: 22,
    paddingBottom: 120,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  topBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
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
    height: 180,
    borderRadius: 34,
    backgroundColor: "#a9b6c6",
  },
  resName: {
    marginTop: 24,
    fontSize: 22,
    fontWeight: "900",
    color: "#20263a",
  },
  desc: {
    marginTop: 10,
    color: "#9ca3af",
    fontSize: 15,
    lineHeight: 24,
    fontWeight: "500",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 26,
    marginTop: 22,
    flexWrap: "wrap",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaText: {
    color: "#20263a",
    fontSize: 15,
    fontWeight: "700",
  },
  categoryScroll: {
    paddingTop: 22,
    paddingBottom: 10,
    gap: 12,
  },
  catBtn: {
    paddingHorizontal: 22,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ececec",
    alignItems: "center",
    justifyContent: "center",
  },
  catBtnActive: {
    backgroundColor: "#f59e0b",
    borderColor: "#f59e0b",
  },
  catText: {
    color: "#20263a",
    fontSize: 16,
    fontWeight: "600",
  },
  catTextActive: {
    color: "#fff",
  },
  menuTitle: {
    marginTop: 8,
    marginBottom: 18,
    fontSize: 18,
    fontWeight: "800",
    color: "#20263a",
  },
  menuRow: {
    justifyContent: "space-between",
    marginBottom: 18,
  },
  menuCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 12,
    marginBottom: 18,
  },
  menuImg: {
    width: "100%",
    height: 96,
    borderRadius: 18,
    backgroundColor: "#a9b6c6",
  },
  menuImgPlaceholder: {
    width: "100%",
    height: 96,
    borderRadius: 18,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
  },
  menuName: {
    marginTop: 12,
    color: "#20263a",
    fontSize: 14,
    fontWeight: "800",
  },
  menuSub: {
    marginTop: 4,
    color: "#7b8090",
    fontSize: 12,
    fontWeight: "500",
  },
  menuDesc: {
    marginTop: 6,
    color: "#9ca3af",
    fontSize: 12,
    fontWeight: "500",
    minHeight: 34,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  ratingText: {
    color: "#6b7280",
    fontSize: 12,
    fontWeight: "600",
  },
  menuBottom: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  price: {
    color: "#20263a",
    fontSize: 18,
    fontWeight: "900",
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#f59e0b",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyBox: {
    marginTop: 20,
    alignItems: "center",
  },
  emptyText: {
    color: "#6b7280",
    fontWeight: "600",
  },
});