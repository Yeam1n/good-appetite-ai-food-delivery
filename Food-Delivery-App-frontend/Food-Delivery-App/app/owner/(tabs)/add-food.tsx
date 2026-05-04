import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createFoodItem } from "../../../lib/services/foodService";
import { getOwnerRestaurantAnyStatus } from "../../../lib/services/ownerStatusService";
import { uploadImageFile } from "../../../lib/services/uploadService";
import {
  IngredientItem,
  MealType,
  OrderType,
} from "../../../store/RestaurantContext";

const basicIngredients: IngredientItem[] = [
  { id: "salt", name: "Salt", iconName: "flask-outline" },
  { id: "chicken", name: "Chicken", iconName: "restaurant-outline" },
  { id: "onion", name: "Onion", iconName: "ellipse-outline" },
  { id: "garlic", name: "Garlic", iconName: "leaf-outline" },
  { id: "pepper", name: "Peppers", iconName: "flame-outline" },
  { id: "ginger", name: "Ginger", iconName: "leaf-outline" },
  { id: "rice", name: "Rice", iconName: "apps-outline" },
  { id: "beef", name: "Beef", iconName: "fast-food-outline" },
  { id: "egg", name: "Egg", iconName: "egg-outline" as any },
  { id: "milk", name: "Milk", iconName: "water-outline" },
  { id: "cheese", name: "Cheese", iconName: "cube-outline" },
  { id: "tomato", name: "Tomato", iconName: "flower-outline" },
  { id: "fish", name: "Fish", iconName: "fish-outline" },
  { id: "burger", name: "Burger Bun", iconName: "fast-food-outline" },
  { id: "lettuce", name: "Lettuce", iconName: "leaf-outline" },
  { id: "carrot", name: "Carrot", iconName: "nutrition-outline" },
  { id: "chili", name: "Chili", iconName: "flame-outline" },
  { id: "potato", name: "Potato", iconName: "ellipse-outline" },
];

type OwnerRestaurant = {
  id: number | string;
  name?: string;
  status?: string;
};

export default function AddFoodScreen() {
  const [ownerRestaurant, setOwnerRestaurant] = useState<OwnerRestaurant | null>(
    null
  );
  const [restaurantLoading, setRestaurantLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [available, setAvailable] = useState(true);
  const [mealType, setMealType] = useState<MealType>("Breakfast");
  const [orderType, setOrderType] = useState<OrderType>("pickup");
  const [selectedIngredients, setSelectedIngredients] = useState<
    IngredientItem[]
  >([]);
  const [foodImage, setFoodImage] = useState("");

  useEffect(() => {
    const loadOwnerRestaurant = async () => {
      try {
        setRestaurantLoading(true);
        const data = await getOwnerRestaurantAnyStatus();
        setOwnerRestaurant(data || null);
      } catch (error) {
        console.log("GET OWNER RESTAURANT ERROR:", error);
        setOwnerRestaurant(null);
      } finally {
        setRestaurantLoading(false);
      }
    };

    loadOwnerRestaurant();
  }, []);

  const restaurantId = useMemo(() => {
    return ownerRestaurant?.id ? String(ownerRestaurant.id) : "";
  }, [ownerRestaurant]);

  const restaurantName = useMemo(() => {
    return ownerRestaurant?.name || "Your Restaurant";
  }, [ownerRestaurant]);

  const restaurantStatus = useMemo(() => {
    return (ownerRestaurant?.status || "").toUpperCase();
  }, [ownerRestaurant]);

  const hasRestaurantProfile = !!ownerRestaurant;

  const toggleIngredient = (ingredient: IngredientItem) => {
    const exists = selectedIngredients.find((i) => i.id === ingredient.id);

    if (exists) {
      setSelectedIngredients((prev) =>
        prev.filter((i) => i.id !== ingredient.id)
      );
    } else {
      setSelectedIngredients((prev) => [...prev, ingredient]);
    }
  };

  const handlePickFoodImage = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          "Permission Needed",
          "Please allow gallery access to upload food image."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        setFoodImage(result.assets[0].uri);
      }
    } catch (error) {
      console.log("PICK FOOD IMAGE ERROR:", error);
      Alert.alert("Failed", "Could not pick image");
    }
  };

  const handleReset = () => {
    setName("");
    setPrice("");
    setCategory("");
    setDescription("");
    setSelectedIngredients([]);
    setAvailable(true);
    setMealType("Breakfast");
    setOrderType("pickup");
    setFoodImage("");
  };

  const shouldUploadImage = (value?: string) => {
    if (!value) return false;
    return value.startsWith("file://") || value.startsWith("content://");
  };

  const handleSave = async () => {
    if (restaurantLoading) {
      Alert.alert("Please wait", "Restaurant information is still loading.");
      return;
    }

    if (!ownerRestaurant || !restaurantId) {
      Alert.alert(
        "Restaurant Required",
        "Please create your restaurant profile first before adding food items."
      );
      return;
    }

    if (restaurantStatus !== "APPROVED") {
      Alert.alert(
        "Approval Required",
        "Your restaurant is not approved yet. Please wait for super admin approval before adding food items."
      );
      return;
    }

    if (!name.trim() || !price.trim() || !description.trim()) {
      Alert.alert("Missing info", "Item name, price, details fill up করো");
      return;
    }

    if (Number.isNaN(Number(price)) || Number(price) <= 0) {
      Alert.alert("Invalid Price", "Please enter a valid food price.");
      return;
    }

    try {
      setSaving(true);

      let finalFoodImage = foodImage.trim();

      if (shouldUploadImage(foodImage)) {
        const uploadResult = await uploadImageFile(foodImage);
        finalFoodImage = uploadResult.url;
      }

      const payload = {
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        category: {
          name: category.trim() || mealType || "Food",
        },
        images: finalFoodImage ? [finalFoodImage] : [],
        restaurantId: Number(restaurantId),
        vegetarian: false,
        seasonal: false,
        ingredients: selectedIngredients.map((item) => ({
          name: item.name,
        })),
        available,
        mealType,
        orderType,
      };

      await createFoodItem(payload as any);

      Alert.alert("Success", `Food item successfully added to ${restaurantName}.`);
      handleReset();
    } catch (error: any) {
      console.log("CREATE FOOD ERROR:", error);
      Alert.alert("Failed", error?.message || "Food create failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Add New Item</Text>

        <View style={styles.restaurantInfoCard}>
          <Ionicons name="restaurant-outline" size={18} color="#ff7a1a" />
          <View style={styles.restaurantInfoTextWrap}>
            <Text style={styles.restaurantInfoLabel}>Adding item for</Text>
            <Text style={styles.restaurantInfoValue}>
              {restaurantLoading
                ? "Loading restaurant..."
                : hasRestaurantProfile
                ? restaurantName
                : "No restaurant created yet"}
            </Text>
          </View>
        </View>

        {hasRestaurantProfile && restaurantStatus !== "APPROVED" ? (
          <View style={styles.noticeCard}>
            <Ionicons
              name="information-circle-outline"
              size={18}
              color="#b45309"
            />
            <Text style={styles.noticeText}>
              Your restaurant is not approved yet. Please wait for super admin
              approval before adding food items.
            </Text>
          </View>
        ) : null}

        <Text style={styles.label}>FOOD IMAGE</Text>
        <Pressable style={styles.imageUploadBox} onPress={handlePickFoodImage}>
          {foodImage ? (
            <Image source={{ uri: foodImage }} style={styles.uploadedImage} />
          ) : (
            <View style={styles.imagePlaceholderWrap}>
              <Ionicons name="image-outline" size={34} color="#20263a" />
              <Text style={styles.imagePlaceholderText}>Tap to add image</Text>
            </View>
          )}
        </Pressable>

        <Text style={styles.label}>ITEM NAME</Text>
        <TextInput
          style={styles.input}
          placeholder="Chicken Biriyani"
          placeholderTextColor="#9ca3af"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>PRICE</Text>
        <TextInput
          style={styles.input}
          placeholder="৳250"
          placeholderTextColor="#9ca3af"
          keyboardType="numeric"
          value={price}
          onChangeText={setPrice}
        />

        <Text style={styles.label}>CATEGORY</Text>
        <TextInput
          style={styles.input}
          placeholder="Biriyani / Burger / Pizza"
          placeholderTextColor="#9ca3af"
          value={category}
          onChangeText={setCategory}
        />

        <Text style={styles.label}>DETAILS</Text>
        <TextInput
          style={[styles.input, styles.detailsInput]}
          multiline
          textAlignVertical="top"
          placeholder="Write item details"
          placeholderTextColor="#9ca3af"
          value={description}
          onChangeText={setDescription}
        />

        <Text style={styles.label}>AVAILABLE</Text>
        <Switch
          value={available}
          onValueChange={setAvailable}
          trackColor={{ false: "#d1d5db", true: "#ffd6bf" }}
          thumbColor={available ? "#ff7a1a" : "#f4f4f5"}
        />

        <Text style={styles.label}>MEAL TYPE</Text>
        <View style={styles.optionRow}>
          {(["Breakfast", "Lunch", "Dinner"] as MealType[]).map((item) => {
            const active = mealType === item;
            return (
              <Pressable
                key={item}
                style={[styles.optionChip, active && styles.optionChipActive]}
                onPress={() => setMealType(item)}
              >
                <Text
                  style={[
                    styles.optionChipText,
                    active && styles.optionChipTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>ORDER TYPE</Text>
        <View style={styles.optionRow}>
          {(["pickup", "delivery"] as OrderType[]).map((item) => {
            const active = orderType === item;
            return (
              <Pressable
                key={item}
                style={[styles.optionChip, active && styles.optionChipActive]}
                onPress={() => setOrderType(item)}
              >
                <Text
                  style={[
                    styles.optionChipText,
                    active && styles.optionChipTextActive,
                  ]}
                >
                  {item === "pickup" ? "Pick Up" : "Delivery"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>INGREDIENTS</Text>

        <View style={styles.ingredientsRow}>
          {basicIngredients.map((item) => {
            const active = selectedIngredients.some((i) => i.id === item.id);

            return (
              <Pressable
                key={item.id}
                style={[
                  styles.ingredientItem,
                  active && styles.ingredientActive,
                ]}
                onPress={() => toggleIngredient(item)}
              >
                <Ionicons
                  name={(item.iconName as any) || "nutrition-outline"}
                  size={20}
                  color={active ? "#ff7a1a" : "#777"}
                />
                <Text style={styles.ingredientText}>{item.name}</Text>
              </Pressable>
            );
          })}
        </View>

        <TouchableOpacity
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.buttonText}>
            {saving ? "SAVING..." : "SAVE CHANGES"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f5f5f5" },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 120 },

  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
    color: "#20263a",
  },

  restaurantInfoCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
  },

  restaurantInfoTextWrap: {
    marginLeft: 10,
    flex: 1,
  },

  restaurantInfoLabel: {
    fontSize: 12,
    color: "#8b90a1",
    fontWeight: "600",
  },

  restaurantInfoValue: {
    marginTop: 2,
    fontSize: 16,
    color: "#20263a",
    fontWeight: "800",
  },

  noticeCard: {
    backgroundColor: "#fff4eb",
    borderWidth: 1,
    borderColor: "#ffd6bf",
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "flex-start",
  },

  noticeText: {
    marginLeft: 10,
    flex: 1,
    color: "#b45309",
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "600",
  },

  label: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 12,
    color: "#20263a",
  },

  imageUploadBox: {
    height: 180,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },

  imagePlaceholderWrap: {
    alignItems: "center",
    justifyContent: "center",
  },

  imagePlaceholderText: {
    marginTop: 8,
    color: "#6b7280",
    fontSize: 14,
    fontWeight: "600",
  },

  uploadedImage: {
    width: "100%",
    height: "100%",
  },

  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    color: "#20263a",
    fontSize: 15,
  },

  detailsInput: {
    minHeight: 90,
  },

  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 4,
  },

  optionChip: {
    paddingHorizontal: 16,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
  },

  optionChipActive: {
    backgroundColor: "#fff4eb",
    borderColor: "#ff7a1a",
  },

  optionChipText: {
    color: "#20263a",
    fontSize: 13,
    fontWeight: "700",
  },

  optionChipTextActive: {
    color: "#ff7a1a",
  },

  ingredientsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 10,
  },

  ingredientItem: {
    width: 90,
    alignItems: "center",
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 12,
  },

  ingredientActive: {
    backgroundColor: "#fff2ea",
  },

  ingredientText: {
    fontSize: 12,
    marginTop: 4,
    textAlign: "center",
    color: "#20263a",
  },

  button: {
    marginTop: 30,
    backgroundColor: "#ff7a1a",
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
  },

  buttonDisabled: {
    opacity: 0.7,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});