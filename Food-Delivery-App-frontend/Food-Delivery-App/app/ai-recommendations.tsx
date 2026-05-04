import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

const mockWeather = "Rainy";
const mockLocation = "Dhaka, Bangladesh";
const mockHour = 14;

const recommendedFoods = [
  {
    id: "1",
    title: "Khichuri",
    subtitle: "Warm comfort food for a rainy afternoon",
    restaurant: "Khanas",
    image: require("../assets/images/food_2.png"),
    reason: "Rain + lunch time = perfect khichuri mood",
    routeId: "1",
  },
  {
    id: "2",
    title: "Beef Bhuna",
    subtitle: "A rich side dish that pairs beautifully",
    restaurant: "Demo Food House",
    image: require("../assets/images/food_5.png"),
    reason: "Best combo with khichuri in cozy weather",
    routeId: "demoRestaurant",
  },
  {
    id: "3",
    title: "Milk Tea",
    subtitle: "A relaxing drink for cloudy weather",
    restaurant: "Crimson Cup",
    image: require("../assets/images/food_6.png"),
    reason: "Hot tea feels right when it is raining",
    routeId: "1",
  },
];

const recommendedRestaurants = [
  {
    id: "1",
    name: "Khanas",
    cuisine: "Bengali & Fast Food",
    eta: "20 min",
  },
  {
    id: "demoRestaurant",
    name: "Demo Food House",
    cuisine: "Biriyani & Burger",
    eta: "18 min",
  },
  {
    id: "2",
    name: "Kudos",
    cuisine: "Cafe & Snacks",
    eta: "15 min",
  },
];

export default function AIRecommendationsScreen() {
  const title = useMemo(() => {
    if (mockHour < 12) return "Smart Breakfast Picks";
    if (mockHour < 17) return "Smart Lunch Picks";
    if (mockHour < 21) return "Smart Dinner Picks";
    return "Late Night Smart Picks";
  }, []);

  const clockText = useMemo(() => {
    if (mockHour < 12) return "Morning";
    if (mockHour < 17) return "Afternoon";
    if (mockHour < 21) return "Evening";
    return "Night";
  }, []);

  const reasonHeadline = useMemo(() => {
    if (mockWeather === "Rainy" && mockHour >= 12 && mockHour <= 16) {
      return "Because it’s raining and it’s lunch time";
    }
    if (mockWeather === "Rainy") {
      return "Because it’s raining outside";
    }
    return "Based on your current time and weather";
  }, []);

  const reasonText = useMemo(() => {
    if (mockWeather === "Rainy" && mockHour >= 12 && mockHour <= 16) {
      return "In Bangladesh, a rainy afternoon often goes best with warm comfort food like khichuri, bhuna and tea. This screen is ready for real AI and weather-based suggestions later.";
    }
    return "This recommendation block is ready for future AI logic using weather, time, location and user preference data.";
  }, []);

  return (
    <View style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topRow}>
          <Pressable style={styles.topBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color="#20263a" />
          </Pressable>

          <Text style={styles.topTitle}>AI Recommendations</Text>

          <View style={{ width: 44 }} />
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroChips}>
            <View style={styles.chip}>
              <Ionicons name="location-outline" size={15} color="#ff7a1a" />
              <Text style={styles.chipText}>{mockLocation}</Text>
            </View>

            <View style={styles.chip}>
              <Ionicons name="time-outline" size={15} color="#ff7a1a" />
              <Text style={styles.chipText}>2:00 PM</Text>
            </View>

            <View style={styles.chip}>
              <Ionicons name="rainy-outline" size={15} color="#ff7a1a" />
              <Text style={styles.chipText}>{mockWeather}</Text>
            </View>
          </View>

          <Text style={styles.heroTitle}>{title}</Text>
          <Text style={styles.heroSubTitle}>
            {clockText} food suggestions built for Bangladesh-style mood,
            weather and meal timing.
          </Text>
        </View>

        <View style={styles.reasonCard}>
          <View style={styles.reasonHeader}>
            <Ionicons name="sparkles-outline" size={18} color="#ff7a1a" />
            <Text style={styles.reasonTitle}>{reasonHeadline}</Text>
          </View>

          <Text style={styles.reasonText}>{reasonText}</Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recommended Foods</Text>
        </View>

        {recommendedFoods.map((item) => (
          <View key={item.id} style={styles.foodCard}>
            <Image source={item.image} style={styles.foodImage} />

            <View style={styles.foodContent}>
              <Text style={styles.foodTitle}>{item.title}</Text>
              <Text style={styles.foodSubTitle}>{item.subtitle}</Text>

              <View style={styles.miniBadge}>
                <Ionicons name="sparkles-outline" size={13} color="#ff7a1a" />
                <Text style={styles.miniBadgeText}>{item.reason}</Text>
              </View>

              <Text style={styles.foodRestaurant}>{item.restaurant}</Text>

              <Pressable
                style={styles.orderBtn}
                onPress={() =>
                  router.push({
                    pathname: "/restaurant/[id]",
                    params: { id: item.routeId },
                  })
                }
              >
                <Text style={styles.orderBtnText}>Order Now</Text>
              </Pressable>
            </View>
          </View>
        ))}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Nearby Matching Restaurants</Text>
        </View>

        {recommendedRestaurants.map((item) => (
          <Pressable
            key={item.id}
            style={styles.restaurantCard}
            onPress={() =>
              router.push({
                pathname: "/restaurant/[id]",
                params: { id: item.id },
              })
            }
          >
            <View style={styles.restaurantLeft}>
              <View style={styles.restaurantIcon}>
                <Ionicons name="restaurant-outline" size={20} color="#ff7a1a" />
              </View>

              <View>
                <Text style={styles.restaurantName}>{item.name}</Text>
                <Text style={styles.restaurantCuisine}>{item.cuisine}</Text>
              </View>
            </View>

            <View style={styles.restaurantRight}>
              <Text style={styles.restaurantEta}>{item.eta}</Text>
              <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
            </View>
          </Pressable>
        ))}

        <View style={styles.noteCard}>
          <Ionicons name="bulb-outline" size={18} color="#ff7a1a" />
          <Text style={styles.noteText}>
            Later you can connect real weather API, current Bangladesh time,
            user location, restaurant menus and AI recommendation logic from the
            backend without changing the main UI flow.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 22,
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
    flex: 1,
    marginLeft: 16,
    fontSize: 20,
    fontWeight: "800",
    color: "#20263a",
  },
  heroCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
  },
  heroChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 14,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff4eb",
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  chipText: {
    marginLeft: 6,
    color: "#b45309",
    fontSize: 12,
    fontWeight: "700",
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#20263a",
  },
  heroSubTitle: {
    marginTop: 8,
    color: "#6b7280",
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "500",
  },
  reasonCard: {
    backgroundColor: "#fff4eb",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ffd6bf",
    padding: 16,
    marginBottom: 18,
  },
  reasonHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  reasonTitle: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: "800",
    color: "#9a3412",
  },
  reasonText: {
    marginTop: 10,
    color: "#9a3412",
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "500",
  },
  sectionHeader: {
    marginBottom: 12,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#20263a",
  },
  foodCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 16,
  },
  foodImage: {
    width: "100%",
    height: 170,
    resizeMode: "cover",
    backgroundColor: "#eef2f6",
  },
  foodContent: {
    padding: 14,
  },
  foodTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#20263a",
  },
  foodSubTitle: {
    marginTop: 6,
    color: "#6b7280",
    fontSize: 14,
    lineHeight: 22,
  },
  miniBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff4eb",
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 12,
    alignSelf: "flex-start",
  },
  miniBadgeText: {
    marginLeft: 6,
    color: "#ff7a1a",
    fontSize: 12,
    fontWeight: "700",
  },
  foodRestaurant: {
    marginTop: 10,
    color: "#ff7a1a",
    fontSize: 13,
    fontWeight: "800",
  },
  orderBtn: {
    marginTop: 14,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  orderBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },
  restaurantCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  restaurantLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  restaurantIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#fff4eb",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: "800",
    color: "#20263a",
  },
  restaurantCuisine: {
    marginTop: 4,
    fontSize: 13,
    color: "#6b7280",
    fontWeight: "500",
  },
  restaurantRight: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 12,
  },
  restaurantEta: {
    marginRight: 6,
    color: "#ff7a1a",
    fontSize: 13,
    fontWeight: "800",
  },
  noteCard: {
    marginTop: 10,
    borderRadius: 18,
    backgroundColor: "#fff4eb",
    borderWidth: 1,
    borderColor: "#ffd6bf",
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  noteText: {
    marginLeft: 10,
    flex: 1,
    color: "#9a3412",
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "600",
  },
});
