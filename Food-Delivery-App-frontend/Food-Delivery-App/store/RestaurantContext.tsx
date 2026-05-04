import React, { createContext, useContext, useMemo, useState } from "react";

export type MealType = "Breakfast" | "Lunch" | "Dinner";
export type OrderType = "pickup" | "delivery";

export type IngredientItem = {
  id: string;
  name: string;
  iconName?: string;
};

export type FoodItem = {
  id: string;
  restaurantId: string;
  name: string;
  price: number;
  category: string;
  description: string;
  image?: string;
  available: boolean;
  mealType: MealType;
  orderType: OrderType;
  ingredients: IngredientItem[];
  rating?: number;
  reviewCount?: number;
};

type RestaurantContextType = {
  foods: FoodItem[];
  addFood: (food: Omit<FoodItem, "id">) => void;
  updateFood: (id: string, data: Partial<Omit<FoodItem, "id">>) => void;
  deleteFood: (id: string) => void;
  toggleAvailability: (id: string) => void;
  getRestaurantFoods: (restaurantId: string) => FoodItem[];
};

const RestaurantContext = createContext<RestaurantContextType | undefined>(
  undefined,
);

const initialFoods: FoodItem[] = [
  {
    id: "demoFood1",
    restaurantId: "demoRestaurant",
    name: "Chicken Thai Biriyani",
    price: 250,
    category: "Biriyani",
    description: "Spicy chicken biriyani with premium rice.",
    available: true,
    mealType: "Lunch",
    orderType: "delivery",
    ingredients: [
      { id: "salt", name: "Salt", iconName: "flask-outline" },
      { id: "chicken", name: "Chicken", iconName: "restaurant-outline" },
      { id: "onion", name: "Onion", iconName: "ellipse-outline" },
    ],
    rating: 4.9,
    reviewCount: 10,
  },
  {
    id: "demoFood2",
    restaurantId: "demoRestaurant",
    name: "Demo Beef Burger",
    price: 280,
    category: "Burger",
    description:
      "Juicy beef burger for testing cart, payment and tracking flow.",
    available: true,
    mealType: "Dinner",
    orderType: "delivery",
    ingredients: [
      { id: "beef", name: "Beef", iconName: "fast-food-outline" },
      { id: "lettuce", name: "Lettuce", iconName: "leaf-outline" },
      { id: "bun", name: "Burger Bun", iconName: "restaurant-outline" },
    ],
    rating: 4.8,
    reviewCount: 12,
  },
];

export function RestaurantProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [foods, setFoods] = useState<FoodItem[]>(initialFoods);

  const addFood = (food: Omit<FoodItem, "id">) => {
    const newFood: FoodItem = {
      id: Date.now().toString(),
      ...food,
    };

    setFoods((prev) => [newFood, ...prev]);
  };

  const updateFood = (id: string, data: Partial<Omit<FoodItem, "id">>) => {
    setFoods((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...data } : item)),
    );
  };

  const deleteFood = (id: string) => {
    setFoods((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleAvailability = (id: string) => {
    setFoods((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, available: !item.available } : item,
      ),
    );
  };

  const getRestaurantFoods = (restaurantId: string) => {
    return foods.filter(
      (item) => String(item.restaurantId) === String(restaurantId),
    );
  };

  const value = useMemo(
    () => ({
      foods,
      addFood,
      updateFood,
      deleteFood,
      toggleAvailability,
      getRestaurantFoods,
    }),
    [foods],
  );

  return (
    <RestaurantContext.Provider value={value}>
      {children}
    </RestaurantContext.Provider>
  );
}

export function useRestaurant() {
  const context = useContext(RestaurantContext);

  if (!context) {
    throw new Error("useRestaurant must be used inside RestaurantProvider");
  }

  return context;
}
