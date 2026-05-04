import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAddress } from "../../context/AddressContext";
import { getRestaurants } from "../../lib/services/restaurantService";
import { getAIFoodRecommendations } from "../../lib/services/aiService";
import { getWeatherByCoordinates } from "../../lib/services/weatherService";

const screenWidth = Dimensions.get("window").width;

/* ---------------- TOP BRANDS ---------------- */

const topBrands = [
  {
    id: "1",
    title: "Domino's Pizza",
    image: require("../../assets/Icon of home/dominios-icon.png"),
  },
  {
    id: "2",
    title: "Herfy",
    image: require("../../assets/Icon of home/herfy-icon.png"),
  },
  {
    id: "3",
    title: "Crisp",
    image: require("../../assets/Icon of home/crisp-icon.png"),
  },
  {
    id: "4",
    title: "Burger King",
    image: require("../../assets/Icon of home/burger king-icon.png"),
  },
  {
    id: "5",
    title: "Carvel",
    image: require("../../assets/Icon of home/Carvel-icon.png"),
  },
  {
    id: "6",
    title: "Crimson Cup",
    image: require("../../assets/Icon of home/crimson-cup-icon.png"),
  },
  {
    id: "7",
    title: "KFC",
    image: require("../../assets/Icon of home/Kfc-icon.png"),
  },
  {
    id: "8",
    title: "Pizza Hut",
    image: require("../../assets/Icon of home/Pizza-Hut-icon.png"),
  },
];

/* ---------------- POSTERS ---------------- */

const posters = [
  { id: "1", image: require("../../assets/Poster/BFC.jpeg") },
  { id: "2", image: require("../../assets/Poster/BowlChow.jpeg") },
  { id: "3", image: require("../../assets/Poster/Bread-And-Beyond.jpeg") },
  { id: "4", image: require("../../assets/Poster/Brew-Buddies.jpeg") },
  { id: "5", image: require("../../assets/Poster/Burger-Xpress.jpeg") },
  { id: "6", image: require("../../assets/Poster/Chef's-Table.jpeg") },
  { id: "7", image: require("../../assets/Poster/Crisp.jpeg") },
  { id: "8", image: require("../../assets/Poster/Domino's-Pizza.jpeg") },
  { id: "9", image: require("../../assets/Poster/Donerci-Flaming-Doner.jpeg") },
  { id: "10", image: require("../../assets/Poster/Fry-Bucket.jpeg") },
  { id: "11", image: require("../../assets/Poster/Herfy.jpeg") },
  {
    id: "12",
    image: require("../../assets/Poster/Homefictionary Limited.jpeg"),
  },
  { id: "13", image: require("../../assets/Poster/Kacchi-Bhai.jpeg") },
  { id: "14", image: require("../../assets/Poster/KFC.jpeg") },
  { id: "15", image: require("../../assets/Poster/Khanas.jpeg") },
  { id: "16", image: require("../../assets/Poster/Mithai.jpeg") },
  { id: "17", image: require("../../assets/Poster/Only-Pasta.jpeg") },
  { id: "18", image: require("../../assets/Poster/Pizza-Heist.jpeg") },
  { id: "19", image: require("../../assets/Poster/Rabit-Bites.jpeg") },
  {
    id: "20",
    image: require("../../assets/Poster/Shwarma-And-Kathi-Roll.jpeg"),
  },
  { id: "21", image: require("../../assets/Poster/Sultans-Dine.jpeg") },
  { id: "22", image: require("../../assets/Poster/Tasty-Treast.jpeg") },
  { id: "23", image: require("../../assets/Poster/Tasty-Treat-Cafe.jpeg") },
  { id: "24", image: require("../../assets/Poster/Tehari-Ghar.jpeg") },
  { id: "25", image: require("../../assets/Poster/Tehari-Khan.jpeg") },
  { id: "26", image: require("../../assets/Poster/The-Clays-Bd.jpeg") },
  { id: "27", image: require("../../assets/Poster/The-DumplingHut.jpeg") },
];

type BackendRestaurant = {
  id: number | string;
  name: string;
  description?: string;
  cuisineType?: string;
  openingHours?: string;
  images?: string[];
  open?: boolean;
};

function getMealTimeFromCurrentHour() {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 11) return "Breakfast";
  if (hour >= 11 && hour < 16) return "Lunch";
  if (hour >= 16 && hour < 19) return "Snacks";
  return "Dinner";
}

export default function Home() {
  const { addresses } = useAddress() as any;

  const primaryAddress =
    Array.isArray(addresses) && addresses.length > 0
      ? addresses.find((item: any) => item.isDefault) || addresses[0]
      : null;

  const deliveryText =
    primaryAddress?.label || primaryAddress?.address || "Set delivery address";

  const posterRef = useRef<FlatList>(null);
  const [activePoster, setActivePoster] = useState(0);
  const [restaurants, setRestaurants] = useState<BackendRestaurant[]>([]);
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const [aiRecommendations, setAiRecommendations] = useState<string[]>([]);
  const [aiPrimaryFood, setAiPrimaryFood] = useState("");
  const [aiWeather, setAiWeather] = useState("");
  const [aiTemp, setAiTemp] = useState<number | null>(null);
  const [aiMealTime, setAiMealTime] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      const next = activePoster === posters.length - 1 ? 0 : activePoster + 1;

      posterRef.current?.scrollToIndex({
        index: next,
        animated: true,
      });

      setActivePoster(next);
    }, 3000);

    return () => clearInterval(timer);
  }, [activePoster]);

  useEffect(() => {
    const loadRestaurants = async () => {
      try {
        setLoadingRestaurants(true);
        const data = await getRestaurants();
        setRestaurants(Array.isArray(data) ? data : []);
      } catch (error) {
        console.log("GET RESTAURANTS ERROR:", error);
        setRestaurants([]);
      } finally {
        setLoadingRestaurants(false);
      }
    };

    loadRestaurants();
  }, []);

  const handleAISuggestion = async () => {
    if (aiLoading) return;

    try {
      setAiLoading(true);
      setAiError("");

      const mealTime = getMealTimeFromCurrentHour();

      const latitude = Number(primaryAddress?.latitude ?? 23.8103);
      const longitude = Number(primaryAddress?.longitude ?? 90.4125);

      const weatherData = await getWeatherByCoordinates(latitude, longitude);

      const payload = {
        weather: weatherData.weather,
        temperature: weatherData.temperature,
        meal_time: mealTime,
        budget: 300,
        spicy: 3,
        sweet: 2,
        humidity: weatherData.humidity,
        rain_mm: weatherData.rainMm,
        estimated_delivery_time_min: 35,
        avg_previous_rating: 4.2,
      };

      const data = await getAIFoodRecommendations(payload);

      setAiRecommendations(Array.isArray(data?.top_foods) ? data.top_foods : []);
      setAiPrimaryFood(data?.primary_food || "");
      setAiWeather(weatherData.weather);
      setAiTemp(weatherData.temperature);
      setAiMealTime(mealTime);

      if (!data?.primary_food) {
        setAiError("No recommendation returned from AI server.");
      }
    } catch (error: any) {
      console.log("AI SUGGESTION ERROR:", error);

      setAiRecommendations([]);
      setAiPrimaryFood("");
      setAiWeather("");
      setAiTemp(null);
      setAiMealTime("");
      setAiError(error?.message || "Failed to load AI recommendation");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <View style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.headerRow}>
          <View style={styles.deliverBox}>
            <Text style={styles.deliverTop}>DELIVER TO</Text>

            <View style={styles.deliverBottomRow}>
              <Text numberOfLines={1} style={styles.deliverPlace}>
                {deliveryText}
              </Text>

              <Ionicons name="chevron-down" size={16} color="#6b7280" />
            </View>
          </View>

          <Pressable
            style={styles.aiBtn}
            onPress={handleAISuggestion}
            disabled={aiLoading}
          >
            <Ionicons
              name={aiLoading ? "hourglass-outline" : "sparkles-outline"}
              size={22}
              color="#ff7a1a"
            />
          </Pressable>
        </View>

        {!!aiPrimaryFood && (
          <View style={styles.aiCard}>
            <View style={styles.aiCardTop}>
              <View style={styles.aiBadge}>
                <Ionicons name="sparkles" size={16} color="#fff" />
                <Text style={styles.aiBadgeText}>AI Picks For You</Text>
              </View>

              <Pressable onPress={handleAISuggestion} disabled={aiLoading}>
                <Ionicons name="refresh-outline" size={20} color="#ff7a1a" />
              </Pressable>
            </View>

            <Text style={styles.aiHeadline}>Recommended right now</Text>
            <Text style={styles.aiPrimaryFood}>{aiPrimaryFood}</Text>

            <Text style={styles.aiSubText}>
              Based on {aiWeather || "current weather"}, {aiMealTime || "current time"}
              {aiTemp !== null ? `, ${aiTemp}°C` : ""}
            </Text>

            <View style={styles.aiChipsWrap}>
              {aiRecommendations.map((item, index) => (
                <View key={`${item}-${index}`} style={styles.aiChip}>
                  <Text style={styles.aiChipText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {!aiPrimaryFood && !!aiError && (
          <View style={styles.aiErrorBox}>
            <Text style={styles.aiErrorText}>{aiError}</Text>
          </View>
        )}

        <Pressable
          style={styles.searchBox}
          onPress={() => router.push("/search")}
        >
          <Ionicons name="search" size={18} color="#9aa6b2" />

          <TextInput
            placeholder="Search dishes, restaurants"
            style={styles.searchInput}
            editable={false}
            placeholderTextColor="#9aa6b2"
          />
        </Pressable>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Top Brands 👑</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {topBrands.map((brand) => (
            <View key={brand.id} style={styles.brandCard}>
              <Image source={brand.image} style={styles.brandLogo} />
              <Text style={styles.brandText}>{brand.title}</Text>
            </View>
          ))}
        </ScrollView>

        <FlatList
          ref={posterRef}
          data={posters}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.posterCard}>
              <Image source={item.image} style={styles.posterImage} />
            </View>
          )}
        />

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Open Restaurants</Text>
        </View>

        {loadingRestaurants ? (
          <Text style={styles.emptyText}>Loading restaurants...</Text>
        ) : restaurants.length === 0 ? (
          <Text style={styles.emptyText}>No approved restaurants found.</Text>
        ) : (
          restaurants.map((r) => {
            const imageSource =
              r.images && r.images.length > 0 && r.images[0]
                ? { uri: r.images[0] }
                : require("../../assets/images/food_1.png");

            return (
              <Pressable
                key={String(r.id)}
                style={styles.resCard}
                onPress={() =>
                  router.push({
                    pathname: "/restaurant/[id]",
                    params: { id: String(r.id) },
                  })
                }
              >
                <Image source={imageSource} style={styles.resImg} />

                <View style={styles.resInfo}>
                  <Text style={styles.resName}>{r.name}</Text>

                  <View style={styles.resMetaRow}>
                    <Text style={styles.metaText}>
                      {r.cuisineType || "Restaurant"}
                    </Text>
                    <Text style={styles.metaText}>
                      {r.openingHours || "Open"}
                    </Text>
                    <Text style={styles.metaText}>
                      {r.open ? "Open Now" : "Available"}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { padding: 16 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deliverBox: {
    flex: 1,
  },
  deliverTop: {
    fontSize: 11,
    color: "#ff7a1a",
    fontWeight: "700",
  },
  deliverBottomRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  deliverPlace: {
    fontSize: 14,
    fontWeight: "700",
  },
  aiBtn: {
    width: 42,
    height: 42,
    backgroundColor: "#fff4eb",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  aiCard: {
    marginTop: 14,
    backgroundColor: "#fff6ef",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#ffd7ba",
  },
  aiCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  aiBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ff7a1a",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  aiBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "800",
    marginLeft: 6,
  },
  aiHeadline: {
    marginTop: 14,
    fontSize: 14,
    color: "#7c5a43",
    fontWeight: "700",
  },
  aiPrimaryFood: {
    marginTop: 6,
    fontSize: 24,
    color: "#20263a",
    fontWeight: "900",
  },
  aiSubText: {
    marginTop: 6,
    color: "#6b7280",
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "500",
  },
  aiChipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 14,
  },
  aiChip: {
    backgroundColor: "#fff",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#ffe3cf",
  },
  aiChipText: {
    color: "#20263a",
    fontSize: 13,
    fontWeight: "700",
  },
  aiErrorBox: {
    marginTop: 14,
    backgroundColor: "#fff1f2",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#fecdd3",
  },
  aiErrorText: {
    color: "#b42318",
    fontSize: 13,
    fontWeight: "600",
  },
  searchBox: {
    marginTop: 12,
    flexDirection: "row",
    backgroundColor: "#f3f5f8",
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
  },
  searchInput: { marginLeft: 8, flex: 1 },
  sectionRow: { marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "700" },
  brandCard: {
    width: 80,
    alignItems: "center",
    marginRight: 10,
  },
  brandLogo: { width: 50, height: 50, resizeMode: "contain" },
  brandText: { fontSize: 12, textAlign: "center" },
  posterCard: {
    width: screenWidth - 32,
    height: 210,
    marginTop: 12,
    borderRadius: 16,
    overflow: "hidden",
  },
  posterImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  resCard: {
    marginTop: 14,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#fff",
  },
  resImg: { width: "100%", height: 140, resizeMode: "cover" },
  resInfo: { padding: 12 },
  resName: { fontWeight: "700", fontSize: 15 },
  resMetaRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 6,
    flexWrap: "wrap",
  },
  metaText: { fontSize: 12 },
  emptyText: {
    marginTop: 16,
    fontSize: 14,
    color: "#6b7280",
  },
});