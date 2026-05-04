import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FoodItem, useRestaurant } from "../../store/RestaurantContext";
import {
  getAllRestaurantsAPI,
  searchFoodsAPI,
  searchRestaurantsAPI,
} from "../../lib/services/searchService";
import { restaurants as staticRestaurants } from "../data/restaurants";

type SearchItem = {
  id: string;
  type: "restaurant" | "food";
  title: string;
  subtitle: string;
  restaurantId: string;
  image?: any;
};

type BackendRestaurant = {
  id: number | string;
  name: string;
  description?: string;
  cuisineType?: string;
  images?: string[];
};

type BackendFood = {
  id: number | string;
  name: string;
  description?: string;
  images?: string[];
  foodCategory?: {
    id?: number | string;
    name?: string;
  };
  restaurant?: {
    id?: number | string;
    name?: string;
  };
};

const recentSeed = ["Kacchi Bhai", "Domino's Pizza", "Burger", "Biriyani"];

export default function SearchScreen() {
  const { foods } = useRestaurant();
  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState(recentSeed);
  const [backendRestaurants, setBackendRestaurants] = useState<
    BackendRestaurant[]
  >([]);
  const [backendFoodResults, setBackendFoodResults] = useState<BackendFood[]>(
    []
  );
  const [backendRestaurantResults, setBackendRestaurantResults] = useState<
    BackendRestaurant[]
  >([]);
  const [loadingSearch, setLoadingSearch] = useState(false);

  useEffect(() => {
    const loadRestaurants = async () => {
      try {
        const data = await getAllRestaurantsAPI();
        setBackendRestaurants(Array.isArray(data) ? data : []);
      } catch (error) {
        console.log("GET ALL RESTAURANTS ERROR:", error);
        setBackendRestaurants([]);
      }
    };

    loadRestaurants();
  }, []);

  useEffect(() => {
    const text = query.trim();

    if (!text) {
      setBackendFoodResults([]);
      setBackendRestaurantResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoadingSearch(true);

        const [restaurantRes, foodRes] = await Promise.all([
          searchRestaurantsAPI(text),
          searchFoodsAPI(text),
        ]);

        setBackendRestaurantResults(
          Array.isArray(restaurantRes) ? restaurantRes : []
        );
        setBackendFoodResults(Array.isArray(foodRes) ? foodRes : []);
      } catch (error) {
        console.log("SEARCH ERROR:", error);
        setBackendRestaurantResults([]);
        setBackendFoodResults([]);
      } finally {
        setLoadingSearch(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  const fallbackFoodResults = useMemo(() => {
    const text = query.trim().toLowerCase();

    if (!text) return [];

    return foods
      .filter((food: FoodItem) => food.available)
      .filter(
        (food: FoodItem) =>
          food.name.toLowerCase().includes(text) ||
          food.category.toLowerCase().includes(text) ||
          food.description.toLowerCase().includes(text)
      )
      .map((food: FoodItem) => {
        const matchedRestaurant =
          staticRestaurants.find(
            (restaurant) => String(restaurant.id) === String(food.restaurantId)
          ) ?? staticRestaurants[0];

        return {
          id: `food-local-${food.id}`,
          type: "food" as const,
          title: food.name,
          subtitle: matchedRestaurant?.name
            ? `${matchedRestaurant.name} • ${food.category}`
            : food.category,
          restaurantId: String(food.restaurantId),
          image: food.image ? { uri: food.image } : matchedRestaurant?.image,
        };
      });
  }, [foods, query]);

  const allResults = useMemo(() => {
    const restaurantResults: SearchItem[] = backendRestaurantResults.map(
      (restaurant) => ({
        id: `restaurant-${restaurant.id}`,
        type: "restaurant",
        title: restaurant.name,
        subtitle: restaurant.cuisineType || "Restaurant",
        restaurantId: String(restaurant.id),
        image:
          restaurant.images && restaurant.images.length > 0
            ? { uri: restaurant.images[0] }
            : undefined,
      })
    );

    const foodResultsFromBackend: SearchItem[] = backendFoodResults.map(
      (food) => ({
        id: `food-${food.id}`,
        type: "food",
        title: food.name,
        subtitle: food.restaurant?.name
          ? `${food.restaurant.name} • ${food.foodCategory?.name || "Food"}`
          : food.foodCategory?.name || "Food",
        restaurantId: String(food.restaurant?.id || ""),
        image:
          food.images && food.images.length > 0
            ? { uri: food.images[0] }
            : undefined,
      })
    );

    const merged = [
      ...restaurantResults,
      ...(foodResultsFromBackend.length > 0
        ? foodResultsFromBackend
        : fallbackFoodResults),
    ];

    return merged.filter(
      (item, index, self) =>
        index ===
        self.findIndex(
          (x) =>
            x.title === item.title &&
            x.restaurantId === item.restaurantId &&
            x.type === item.type
        )
    );
  }, [backendRestaurantResults, backendFoodResults, fallbackFoodResults]);

  const suggestions = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return [];
    return allResults.slice(0, 8);
  }, [allResults, query]);

  const popularRestaurants = useMemo(() => {
    if (backendRestaurants.length > 0) return backendRestaurants;
    return staticRestaurants;
  }, [backendRestaurants]);

  const saveRecent = (value: string) => {
    setRecentSearches((prev) => {
      const next = [value, ...prev.filter((item) => item !== value)];
      return next.slice(0, 6);
    });
  };

  const openRestaurant = (item: SearchItem) => {
    saveRecent(item.title);

    if (item.restaurantId) {
      router.push({
        pathname: "/restaurant/[id]",
        params: { id: item.restaurantId },
      });
    }
  };

  const tapRecent = (value: string) => {
    setQuery(value);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.searchRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={26} color="#20263a" />
          </Pressable>

          <View style={styles.searchBox}>
            <Ionicons name="search" size={24} color="#20263a" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search for restaurants & shops"
              placeholderTextColor="#9ca3af"
              style={styles.searchInput}
            />
            <View style={styles.micDivider} />
            <Ionicons name="mic" size={24} color="#dc2626" />
          </View>
        </View>

        {query.trim() ? (
          <>
            {loadingSearch ? (
              <View style={styles.emptyBox}>
                <Ionicons
                  name="search-outline"
                  size={28}
                  color="#9ca3af"
                  style={{ marginBottom: 8 }}
                />
                <Text style={styles.emptyText}>Searching...</Text>
              </View>
            ) : suggestions.length > 0 ? (
              <View style={styles.resultSection}>
                <Text style={styles.sectionTitle}>Suggestions</Text>

                {suggestions.map((item) => (
                  <Pressable
                    key={item.id}
                    style={styles.resultCard}
                    onPress={() => openRestaurant(item)}
                  >
                    <View style={styles.resultLeft}>
                      <View style={styles.resultImageWrap}>
                        {item.image ? (
                          <Image
                            source={item.image}
                            style={styles.resultImage}
                          />
                        ) : (
                          <View style={styles.resultImagePlaceholder}>
                            <Ionicons
                              name={
                                item.type === "restaurant"
                                  ? "storefront-outline"
                                  : "fast-food-outline"
                              }
                              size={20}
                              color="#7b8090"
                            />
                          </View>
                        )}
                      </View>

                      <View style={styles.resultTextWrap}>
                        <Text style={styles.resultTitle}>{item.title}</Text>
                        <Text style={styles.resultSubtitle}>
                          {item.subtitle}
                        </Text>
                      </View>
                    </View>

                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color="#9ca3af"
                    />
                  </Pressable>
                ))}
              </View>
            ) : (
              <View style={styles.emptyBox}>
                <Ionicons
                  name="search-outline"
                  size={28}
                  color="#9ca3af"
                  style={{ marginBottom: 8 }}
                />
                <Text style={styles.emptyText}>
                  No restaurant or food found
                </Text>
              </View>
            )}
          </>
        ) : (
          <>
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>Recent Searches</Text>
              <View style={styles.chipWrap}>
                {recentSearches.map((item) => (
                  <Pressable
                    key={item}
                    style={styles.chip}
                    onPress={() => tapRecent(item)}
                  >
                    <Ionicons
                      name="time-outline"
                      size={16}
                      color="#6b7280"
                      style={{ marginRight: 6 }}
                    />
                    <Text style={styles.chipText}>{item}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>
                Popular searches in Restaurants
              </Text>
              <View style={styles.chipWrap}>
                {popularRestaurants.slice(0, 6).map((restaurant: any) => (
                  <Pressable
                    key={String(restaurant.id)}
                    style={styles.chip}
                    onPress={() => tapRecent(restaurant.name)}
                  >
                    <Text style={styles.chipText}>{restaurant.name}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>Popular Foods</Text>
              <View style={styles.popularList}>
                {foods
                  .filter((food: FoodItem) => food.available)
                  .slice(0, 8)
                  .map((food: FoodItem) => {
                    const matchedRestaurant =
                      staticRestaurants.find(
                        (restaurant) =>
                          String(restaurant.id) === String(food.restaurantId)
                      ) ?? staticRestaurants[0];

                    return (
                      <Pressable
                        key={food.id}
                        style={styles.popularRow}
                        onPress={() =>
                          openRestaurant({
                            id: `food-${food.id}`,
                            type: "food",
                            title: food.name,
                            subtitle: matchedRestaurant?.name || "Restaurant",
                            restaurantId: String(food.restaurantId),
                            image: food.image
                              ? { uri: food.image }
                              : matchedRestaurant?.image,
                          })
                        }
                      >
                        <Ionicons
                          name="fast-food-outline"
                          size={18}
                          color="#20263a"
                        />
                        <Text style={styles.popularText}>{food.name}</Text>
                      </Pressable>
                    );
                  })}
              </View>
            </View>
          </>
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
    paddingTop: 20,
    paddingBottom: 40,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 24,
  },
  backBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  searchBox: {
    flex: 1,
    height: 54,
    borderRadius: 27,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: "#20263a",
    fontWeight: "500",
  },
  micDivider: {
    width: 1,
    height: 28,
    backgroundColor: "#d1d5db",
    marginRight: 12,
  },
  sectionBlock: {
    marginBottom: 26,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#6b7280",
    marginBottom: 16,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  chip: {
    backgroundColor: "#eceff3",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  chipText: {
    color: "#20263a",
    fontSize: 15,
    fontWeight: "500",
  },
  popularList: {
    gap: 10,
  },
  popularRow: {
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  popularText: {
    marginLeft: 10,
    fontSize: 15,
    fontWeight: "600",
    color: "#20263a",
  },
  resultSection: {
    marginTop: 4,
  },
  resultCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  resultLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  resultImageWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#eef2f6",
    marginRight: 12,
  },
  resultImage: {
    width: "100%",
    height: "100%",
  },
  resultImagePlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  resultTextWrap: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#20263a",
  },
  resultSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: "#8b90a1",
    fontWeight: "500",
  },
  emptyBox: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
    marginTop: 8,
  },
  emptyText: {
    fontSize: 15,
    color: "#8b90a1",
    fontWeight: "600",
  },
});