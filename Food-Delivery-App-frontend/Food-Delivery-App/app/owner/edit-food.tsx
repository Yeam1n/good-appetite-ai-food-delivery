import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
    Alert,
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
import {
    FoodItem,
    IngredientItem,
    MealType,
    OrderType,
    useRestaurant,
} from "../../store/RestaurantContext";

const basicIngredients: IngredientItem[] = [
  { id: "salt", name: "Salt", iconName: "flask-outline" },
  { id: "chicken", name: "Chicken", iconName: "restaurant-outline" },
  { id: "onion", name: "Onion", iconName: "ellipse-outline" },
  { id: "garlic", name: "Garlic", iconName: "leaf-outline" },
  { id: "pepper", name: "Peppers", iconName: "flame-outline" },
  { id: "ginger", name: "Ginger", iconName: "leaf-outline" },
  { id: "rice", name: "Rice", iconName: "apps-outline" },
  { id: "beef", name: "Beef", iconName: "fast-food-outline" },
];

export default function EditFoodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { foods, updateFood } = useRestaurant();

  const food = useMemo(() => {
    return foods.find((item: FoodItem) => item.id === id) ?? foods[0];
  }, [foods, id]);

  const [name, setName] = useState(food?.name || "");
  const [price, setPrice] = useState(String(food?.price || ""));
  const [category, setCategory] = useState(food?.category || "");
  const [description, setDescription] = useState(food?.description || "");
  const [available, setAvailable] = useState(food?.available ?? true);
  const [mealType, setMealType] = useState<MealType>(
    food?.mealType || "Breakfast",
  );
  const [orderType, setOrderType] = useState<OrderType>(
    food?.orderType || "pickup",
  );
  const [selectedIngredients, setSelectedIngredients] = useState<
    IngredientItem[]
  >(food?.ingredients || []);

  const toggleIngredient = (ingredient: IngredientItem) => {
    const exists = selectedIngredients.find(
      (item) => item.id === ingredient.id,
    );

    if (exists) {
      setSelectedIngredients((prev) =>
        prev.filter((item) => item.id !== ingredient.id),
      );
    } else {
      setSelectedIngredients((prev) => [...prev, ingredient]);
    }
  };

  const isSelected = (id: string) =>
    selectedIngredients.some((item) => item.id === id);

  const handleSave = () => {
    if (!food) return;

    if (!name.trim() || !price.trim() || !description.trim()) {
      Alert.alert("Missing তথ্য", "Item name, price, details fill up করো");
      return;
    }

    updateFood(food.id, {
      name: name.trim(),
      price: Number(price),
      category: category.trim() || "Food",
      description: description.trim(),
      available,
      mealType,
      orderType,
      ingredients: selectedIngredients,
    });

    Alert.alert("Success", "Food updated successfully");
    router.replace({
      pathname: "/owner/food-details" as any,
      params: { id: food.id },
    });
  };

  const IngredientChip = ({ item }: { item: IngredientItem }) => {
    const active = isSelected(item.id);

    return (
      <Pressable
        style={styles.ingredientItem}
        onPress={() => toggleIngredient(item)}
      >
        <View
          style={[
            styles.ingredientIconWrap,
            active && styles.ingredientIconWrapActive,
          ]}
        >
          <Ionicons
            name={(item.iconName as any) || "nutrition-outline"}
            size={20}
            color={active ? "#ff7a1a" : "#7b8090"}
          />
        </View>
        <Text style={styles.ingredientText}>{item.name}</Text>
      </Pressable>
    );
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

          <Text style={styles.title}>Edit Item</Text>

          <View style={{ width: 44 }} />
        </View>

        <Text style={styles.label}>ITEM NAME</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} />

        <Text style={styles.label}>PRICE</Text>
        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          keyboardType="numeric"
        />

        <Text style={styles.label}>CATEGORY</Text>
        <TextInput
          style={styles.input}
          value={category}
          onChangeText={setCategory}
        />

        <Text style={styles.label}>MEAL TYPE</Text>
        <View style={styles.mealRow}>
          {(["Breakfast", "Lunch", "Dinner"] as MealType[]).map((item) => {
            const active = mealType === item;
            return (
              <TouchableOpacity
                key={item}
                style={[styles.mealBtn, active && styles.mealBtnActive]}
                onPress={() => setMealType(item)}
              >
                <Text
                  style={[styles.mealText, active && styles.mealTextActive]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>ORDER TYPE</Text>
        <View style={styles.orderTypeRow}>
          <Pressable
            style={styles.optionRow}
            onPress={() => setOrderType("pickup")}
          >
            <View
              style={[
                styles.checkbox,
                orderType === "pickup" && styles.checkboxActive,
              ]}
            >
              {orderType === "pickup" ? (
                <Ionicons name="checkmark" size={14} color="#ff7a1a" />
              ) : null}
            </View>
            <Text style={styles.optionText}>Pick up</Text>
          </Pressable>

          <Pressable
            style={styles.optionRow}
            onPress={() => setOrderType("delivery")}
          >
            <View
              style={[
                styles.checkbox,
                orderType === "delivery" && styles.checkboxActive,
              ]}
            >
              {orderType === "delivery" ? (
                <Ionicons name="checkmark" size={14} color="#ff7a1a" />
              ) : null}
            </View>
            <Text style={styles.optionText}>Delivery</Text>
          </Pressable>
        </View>

        <View style={styles.availableRow}>
          <Text style={styles.label}>AVAILABLE</Text>
          <Switch value={available} onValueChange={setAvailable} />
        </View>

        <Text style={styles.label}>INGREDIENTS</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.ingredientsRow}>
            {basicIngredients.map((item) => (
              <IngredientChip key={item.id} item={item} />
            ))}
          </View>
        </ScrollView>

        <Text style={styles.label}>DETAILS</Text>
        <TextInput
          style={[styles.input, styles.detailsInput]}
          multiline
          value={description}
          onChangeText={setDescription}
        />

        <TouchableOpacity style={styles.button} onPress={handleSave}>
          <Text style={styles.buttonText}>SAVE CHANGES</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f5f5f5" },
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  content: { padding: 22, paddingBottom: 120 },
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
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#20263a",
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#2f3443",
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    color: "#20263a",
  },
  mealRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  mealBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  mealBtnActive: {
    backgroundColor: "#ff7a1a",
    borderColor: "#ff7a1a",
  },
  mealText: {
    color: "#20263a",
    fontWeight: "700",
  },
  mealTextActive: {
    color: "#fff",
  },
  orderTypeRow: {
    flexDirection: "row",
    gap: 20,
    marginTop: 4,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.2,
    borderColor: "#d1d5db",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    marginRight: 8,
  },
  checkboxActive: {
    borderColor: "#ff7a1a",
    backgroundColor: "#fff7f0",
  },
  optionText: {
    fontSize: 16,
    color: "#9ca3af",
    fontWeight: "500",
  },
  availableRow: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ingredientsRow: {
    flexDirection: "row",
    gap: 14,
    paddingBottom: 4,
  },
  ingredientItem: {
    alignItems: "center",
    width: 72,
  },
  ingredientIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
  },
  ingredientIconWrapActive: {
    backgroundColor: "#fff2ea",
    borderColor: "#ffd7bf",
  },
  ingredientText: {
    marginTop: 8,
    fontSize: 12,
    color: "#8b90a1",
    textAlign: "center",
    fontWeight: "500",
  },
  detailsInput: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  button: {
    marginTop: 28,
    backgroundColor: "#ff7a1a",
    paddingVertical: 20,
    borderRadius: 18,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
});
