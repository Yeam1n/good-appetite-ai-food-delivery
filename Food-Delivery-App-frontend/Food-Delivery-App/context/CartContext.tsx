import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  addToCartAPI,
  getCart,
  removeCartItem,
  updateCartQty,
} from "../lib/services/cartService";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  size?: string;
  qty: number;
  image: any;
  restaurantName?: string;
};

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (item: Omit<CartItem, "qty">, qty?: number) => Promise<void>;
  increaseQty: (id: string) => Promise<void>;
  decreaseQty: (id: string) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  total: number;
  refreshCart: () => Promise<void>;
};

type BackendCartItem = {
  id: number;
  quantity: number;
  food?: {
    id: number;
    name: string;
    price: number;
    images?: string[];
    restaurant?: {
      name?: string;
    };
  };
};

type BackendCart = {
  items?: BackendCartItem[];
};

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const refreshCart = async () => {
    try {
      const data: BackendCart = await getCart();

      const mappedItems: CartItem[] = Array.isArray(data?.items)
        ? data.items.map((item) => ({
            id: String(item.food?.id ?? item.id),
            name: item.food?.name || "Food Item",
            price: Number(item.food?.price ?? 0),
            qty: Number(item.quantity ?? 1),
            image:
              item.food?.images && item.food.images.length > 0
                ? { uri: item.food.images[0] }
                : undefined,
            restaurantName: item.food?.restaurant?.name || "Restaurant",
          }))
        : [];

      setCartItems(mappedItems);
    } catch (error) {
      console.log("REFRESH CART ERROR:", error);
      setCartItems([]);
    }
  };

  useEffect(() => {
    refreshCart();
  }, []);

  const addToCart = async (item: Omit<CartItem, "qty">, qty: number = 1) => {
    try {
      const safeQty = qty > 0 ? qty : 1;

      await addToCartAPI({
        menuItemId: Number(item.id),
        quantity: safeQty,
        ingredients: [],
        specialInstructions: "",
      });

      await refreshCart();
    } catch (error) {
      console.log("ADD TO CART ERROR:", error);
      throw error;
    }
  };

  const increaseQty = async (id: string) => {
    try {
      const cartData: BackendCart = await getCart();
      const matched = cartData?.items?.find(
        (item) => String(item.food?.id) === String(id)
      );

      if (!matched) return;

      await updateCartQty({
        cartItemId: matched.id,
        quantity: Number(matched.quantity) + 1,
      });

      await refreshCart();
    } catch (error) {
      console.log("INCREASE CART QTY ERROR:", error);
      throw error;
    }
  };

  const decreaseQty = async (id: string) => {
    try {
      const cartData: BackendCart = await getCart();
      const matched = cartData?.items?.find(
        (item) => String(item.food?.id) === String(id)
      );

      if (!matched) return;

      const nextQty = Number(matched.quantity) - 1;

      if (nextQty <= 0) {
        await removeCartItem(matched.id);
      } else {
        await updateCartQty({
          cartItemId: matched.id,
          quantity: nextQty,
        });
      }

      await refreshCart();
    } catch (error) {
      console.log("DECREASE CART QTY ERROR:", error);
      throw error;
    }
  };

  const removeItem = async (id: string) => {
    try {
      const cartData: BackendCart = await getCart();
      const matched = cartData?.items?.find(
        (item) => String(item.food?.id) === String(id)
      );

      if (!matched) return;

      await removeCartItem(matched.id);
      await refreshCart();
    } catch (error) {
      console.log("REMOVE CART ITEM ERROR:", error);
      throw error;
    }
  };

  const total = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  }, [cartItems]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        increaseQty,
        decreaseQty,
        removeItem,
        total,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}