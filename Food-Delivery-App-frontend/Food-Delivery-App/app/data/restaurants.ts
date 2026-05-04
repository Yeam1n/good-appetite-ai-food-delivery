export type MenuItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  image: any;
  restaurantName: string;
};

export type Restaurant = {
  id: string;
  name: string;
  foods: string[];
  categories: string[];
  rating: number;
  delivery: string;
  time: string;
  image: any;
  description: string;
  menu: MenuItem[];
  status?: "approved" | "pending_approval" | "rejected";
};

export const restaurants: Restaurant[] = [
  {
    id: "1",
    name: "Khanas",
    foods: ["Burger", "Chicken", "Pizza"],
    categories: ["Burger", "Pizza", "Chicken"],
    rating: 4.6,
    delivery: "Free",
    time: "20 min",
    image: require("../../assets/restaurantimg/restaurant_1.jpg"),
    description:
      "Fresh and tasty fast food with burger, chicken and pizza items for every craving.",
    status: "approved",
    menu: [
      {
        id: "k1",
        name: "Burger Ferguson",
        category: "Burger",
        price: 40,
        image: require("../../assets/images/food_1.png"),
        restaurantName: "Khanas",
      },
      {
        id: "k2",
        name: "Rockin' Burgers",
        category: "Burger",
        price: 40,
        image: require("../../assets/images/food_2.png"),
        restaurantName: "Khanas",
      },
      {
        id: "k3",
        name: "Buffalo Burger",
        category: "Burger",
        price: 45,
        image: require("../../assets/images/food_3.png"),
        restaurantName: "Khanas",
      },
      {
        id: "k4",
        name: "Cheese Pizza",
        category: "Pizza",
        price: 55,
        image: require("../../assets/images/food_4.png"),
        restaurantName: "Khanas",
      },
      {
        id: "k5",
        name: "Fried Chicken",
        category: "Chicken",
        price: 65,
        image: require("../../assets/images/food_5.png"),
        restaurantName: "Khanas",
      },
    ],
  },
  {
    id: "2",
    name: "Kudos",
    foods: ["Burger", "Coffee", "Sandwich"],
    categories: ["Burger", "Sandwich", "Coffee"],
    rating: 4.5,
    delivery: "Free",
    time: "18 min",
    image: require("../../assets/restaurantimg/restaurant_2.jpg"),
    description:
      "Popular place for burgers, sandwiches and quick snacks with a smooth cafe vibe.",
    status: "approved",
    menu: [
      {
        id: "ku1",
        name: "Smokin' Burger",
        category: "Burger",
        price: 60,
        image: require("../../assets/images/food_2.png"),
        restaurantName: "Kudos",
      },
      {
        id: "ku2",
        name: "Chicken Sandwich",
        category: "Sandwich",
        price: 48,
        image: require("../../assets/images/food_5.png"),
        restaurantName: "Kudos",
      },
      {
        id: "ku3",
        name: "Cold Coffee",
        category: "Coffee",
        price: 30,
        image: require("../../assets/images/food_6.png"),
        restaurantName: "Kudos",
      },
    ],
  },
  {
    id: "3",
    name: "Burger Lab",
    foods: ["Burger", "Fries", "Drinks"],
    categories: ["Burger", "Fast Food"],
    rating: 4.8,
    delivery: "Free",
    time: "22 min",
    image: require("../../assets/restaurantimg/restaurant_3.jpg"),
    description:
      "A burger focused restaurant with juicy patties, fries and refreshing combo meals.",
    status: "approved",
    menu: [
      {
        id: "bl1",
        name: "Lab Burger",
        category: "Burger",
        price: 70,
        image: require("../../assets/images/food_1.png"),
        restaurantName: "Burger Lab",
      },
      {
        id: "bl2",
        name: "Double Beef Burger",
        category: "Burger",
        price: 85,
        image: require("../../assets/images/food_2.png"),
        restaurantName: "Burger Lab",
      },
      {
        id: "bl3",
        name: "French Fries",
        category: "Fries",
        price: 25,
        image: require("../../assets/images/food_3.png"),
        restaurantName: "Burger Lab",
      },
    ],
  },
  {
    id: "4",
    name: "Pizzaburg",
    foods: ["Pizza", "Burger", "Pasta"],
    categories: ["Pizza", "Burger", "Pasta"],
    rating: 4.4,
    delivery: "Free",
    time: "24 min",
    image: require("../../assets/restaurantimg/restaurant_4.jpg"),
    description:
      "A mix of pizza, burger and pasta dishes with family style portions and rich taste.",
    status: "approved",
    menu: [
      {
        id: "pb1",
        name: "Pizza Calzone European",
        category: "Pizza",
        price: 32,
        image: require("../../assets/images/food_3.png"),
        restaurantName: "Pizzaburg",
      },
      {
        id: "pb2",
        name: "Cheese Pizza",
        category: "Pizza",
        price: 55,
        image: require("../../assets/images/food_6.png"),
        restaurantName: "Pizzaburg",
      },
      {
        id: "pb3",
        name: "Pasta Alfredo",
        category: "Pasta",
        price: 50,
        image: require("../../assets/images/food_4.png"),
        restaurantName: "Pizzaburg",
      },
    ],
  },
  {
    id: "5",
    name: "Momos House",
    foods: ["Momos", "Soup", "Snacks"],
    categories: ["Momos", "Snacks"],
    rating: 4.3,
    delivery: "Free",
    time: "19 min",
    image: require("../../assets/restaurantimg/restaurant_5.jpg"),
    description:
      "Delicious momos and light snacks made for quick bites and warm comfort food.",
    status: "approved",
    menu: [
      {
        id: "mh1",
        name: "Beef Momos",
        category: "Momos",
        price: 45,
        image: require("../../assets/images/food_8.png"),
        restaurantName: "Momos House",
      },
      {
        id: "mh2",
        name: "Chicken Soup",
        category: "Soup",
        price: 35,
        image: require("../../assets/images/food_7.png"),
        restaurantName: "Momos House",
      },
    ],
  },
  {
    id: "6",
    name: "BFC",
    foods: ["Fried Chicken", "Burger"],
    categories: ["Chicken", "Burger"],
    rating: 4.5,
    delivery: "Free",
    time: "21 min",
    image: require("../../assets/restaurantimg/restaurant_6.jpg"),
    description:
      "Crispy fried chicken and burger combos with a bold spicy fast food experience.",
    status: "approved",
    menu: [
      {
        id: "bfc1",
        name: "Fried Chicken Combo",
        category: "Chicken",
        price: 80,
        image: require("../../assets/images/food_7.png"),
        restaurantName: "BFC",
      },
      {
        id: "bfc2",
        name: "Crunch Burger",
        category: "Burger",
        price: 58,
        image: require("../../assets/images/food_2.png"),
        restaurantName: "BFC",
      },
    ],
  },
  {
    id: "7",
    name: "KFC",
    foods: ["Chicken", "Burger", "Fries"],
    categories: ["Chicken", "Burger"],
    rating: 4.9,
    delivery: "Free",
    time: "17 min",
    image: require("../../assets/restaurantimg/restaurant_7.jpg"),
    description:
      "Classic crispy chicken meals, fries and burger options with quick delivery.",
    status: "approved",
    menu: [
      {
        id: "kfc1",
        name: "Hot Wings Box",
        category: "Chicken",
        price: 90,
        image: require("../../assets/images/food_7.png"),
        restaurantName: "KFC",
      },
      {
        id: "kfc2",
        name: "Zinger Burger",
        category: "Burger",
        price: 85,
        image: require("../../assets/images/food_2.png"),
        restaurantName: "KFC",
      },
    ],
  },
  {
    id: "8",
    name: "Prince",
    foods: ["Burger", "Pizza", "Drinks"],
    categories: ["Burger", "Pizza"],
    rating: 4.2,
    delivery: "Free",
    time: "23 min",
    image: require("../../assets/restaurantimg/restaurant_8.jpg"),
    description:
      "A casual food spot with burgers, pizzas and refreshing drink options.",
    status: "approved",
    menu: [
      {
        id: "p1",
        name: "Prince Burger",
        category: "Burger",
        price: 50,
        image: require("../../assets/images/food_1.png"),
        restaurantName: "Prince",
      },
      {
        id: "p2",
        name: "Mini Pizza",
        category: "Pizza",
        price: 45,
        image: require("../../assets/images/food_4.png"),
        restaurantName: "Prince",
      },
    ],
  },
  {
    id: "9",
    name: "Muslim Sweets",
    foods: ["Dessert", "Sweets", "Snacks"],
    categories: ["Dessert", "Sweets"],
    rating: 4.6,
    delivery: "Free",
    time: "16 min",
    image: require("../../assets/restaurantimg/restaurant_9.jpg"),
    description:
      "Sweet dishes, desserts and snacks with traditional flavors and fresh preparation.",
    status: "approved",
    menu: [
      {
        id: "ms1",
        name: "Rasgulla",
        category: "Dessert",
        price: 20,
        image: require("../../assets/images/food_6.png"),
        restaurantName: "Muslim Sweets",
      },
      {
        id: "ms2",
        name: "Sweet Box",
        category: "Sweets",
        price: 70,
        image: require("../../assets/images/food_5.png"),
        restaurantName: "Muslim Sweets",
      },
    ],
  },
  {
    id: "demoRestaurant",
    name: "Demo Food House",
    foods: ["Biriyani", "Burger"],
    categories: ["Biriyani", "Burger"],
    rating: 4.9,
    delivery: "Free",
    time: "20 min",
    image: require("../../assets/restaurantimg/restaurant_1.jpg"),
    description: "Demo restaurant for testing full order flow.",
    status: "approved",
    menu: [
      {
        id: "demoFoodMenu1",
        name: "Demo Special Burger",
        category: "Burger",
        price: 220,
        image: require("../../assets/images/food_1.png"),
        restaurantName: "Demo Food House",
      },
      {
        id: "demoFoodMenu2",
        name: "Demo Chicken Biriyani",
        category: "Biriyani",
        price: 250,
        image: require("../../assets/images/food_2.png"),
        restaurantName: "Demo Food House",
      },
    ],
  },
];
