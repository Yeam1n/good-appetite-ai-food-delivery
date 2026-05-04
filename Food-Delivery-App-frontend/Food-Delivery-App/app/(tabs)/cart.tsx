import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  getCart,
  removeCartItem,
  updateCartQty,
} from "../../lib/services/cartService";

type BackendCartItem = {
  id: number;
  quantity: number;
  totalPrice?: number;
  ingredients?: string[];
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
  id?: number;
  total?: number;
  items?: BackendCartItem[];
};

export default function CartScreen() {
  const [cart, setCart] = useState<BackendCart | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCart = async () => {
    try {
      setLoading(true);
      const data = await getCart();
      setCart(data || null);
    } catch (error) {
      console.log("GET CART ERROR:", error);
      setCart({ items: [] });
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCart();
    }, [])
  );

  const cartItems = cart?.items || [];

  const groupedRestaurantName = useMemo(() => {
    if (!cartItems.length) return "Your Cart";
    return cartItems[0]?.food?.restaurant?.name || "Your Restaurant";
  }, [cartItems]);

  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      const price = Number(item?.food?.price ?? 0);
      const qty = Number(item?.quantity ?? 0);
      return sum + price * qty;
    }, 0);
  }, [cartItems]);

  const deliveryFee = cartItems.length > 0 ? 40 : 0;
  const serviceFee = cartItems.length > 0 ? 10 : 0;
  const grandTotal = subtotal + deliveryFee + serviceFee;

  const totalItems = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + Number(item.quantity ?? 0), 0);
  }, [cartItems]);

  const increaseQty = async (item: BackendCartItem) => {
    try {
      await updateCartQty({
        cartItemId: item.id,
        quantity: Number(item.quantity) + 1,
      });
      await loadCart();
    } catch (error) {
      console.log("INCREASE QTY ERROR:", error);
    }
  };

  const decreaseQty = async (item: BackendCartItem) => {
    const nextQty = Number(item.quantity) - 1;

    try {
      if (nextQty <= 0) {
        await removeCartItem(item.id);
      } else {
        await updateCartQty({
          cartItemId: item.id,
          quantity: nextQty,
        });
      }
      await loadCart();
    } catch (error) {
      console.log("DECREASE QTY ERROR:", error);
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    try {
      await removeCartItem(itemId);
      await loadCart();
    } catch (error) {
      console.log("REMOVE ITEM ERROR:", error);
    }
  };

  const handlePlaceOrder = () => {
    if (!cartItems.length) return;

    router.push({
      pathname: "/payment",
      params: {
        total: String(grandTotal),
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.wrapper}>
        <View style={styles.header}>
          <Text style={styles.title}>My Cart</Text>
          <Text style={styles.subtitle}>{groupedRestaurantName}</Text>
        </View>

        {loading ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>Loading cart...</Text>
          </View>
        ) : cartItems.length === 0 ? (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconBox}>
              <Ionicons name="cart-outline" size={42} color="#9ca3af" />
            </View>
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptySub}>
              Add some delicious food and come back here
            </Text>

            <Pressable
              style={styles.browseBtn}
              onPress={() => router.replace("/(tabs)/home")}
            >
              <Text style={styles.browseBtnText}>Browse Foods</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {cartItems.map((item) => {
                const imageSource =
                  item?.food?.images && item.food.images.length > 0
                    ? { uri: item.food.images[0] }
                    : null;

                const itemPrice = Number(item?.food?.price ?? 0);
                const itemQty = Number(item?.quantity ?? 0);

                return (
                  <View key={String(item.id)} style={styles.card}>
                    <View style={styles.cardLeft}>
                      {imageSource ? (
                        <Image source={imageSource} style={styles.foodImage} />
                      ) : (
                        <View style={styles.imagePlaceholder}>
                          <Ionicons
                            name="fast-food-outline"
                            size={26}
                            color="#7b8090"
                          />
                        </View>
                      )}
                    </View>

                    <View style={styles.cardMiddle}>
                      <Text style={styles.foodName} numberOfLines={1}>
                        {item?.food?.name || "Food Item"}
                      </Text>

                      <Text style={styles.restaurantText} numberOfLines={1}>
                        {item?.food?.restaurant?.name || "Restaurant"}
                      </Text>

                      <Text style={styles.foodPrice}>৳{itemPrice}</Text>

                      <View style={styles.qtyRow}>
                        <Pressable
                          style={styles.qtyBtn}
                          onPress={() => decreaseQty(item)}
                        >
                          <Ionicons name="remove" size={18} color="#20263a" />
                        </Pressable>

                        <Text style={styles.qtyText}>{itemQty}</Text>

                        <Pressable
                          style={[styles.qtyBtn, styles.qtyBtnActive]}
                          onPress={() => increaseQty(item)}
                        >
                          <Ionicons name="add" size={18} color="#fff" />
                        </Pressable>
                      </View>
                    </View>

                    <View style={styles.cardRight}>
                      <Pressable
                        style={styles.deleteBtn}
                        onPress={() => handleRemoveItem(item.id)}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={18}
                          color="#ef4444"
                        />
                      </Pressable>

                      <Text style={styles.itemTotal}>৳{itemPrice * itemQty}</Text>
                    </View>
                  </View>
                );
              })}

              <View style={styles.summaryCard}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Items</Text>
                  <Text style={styles.summaryValue}>{totalItems}</Text>
                </View>

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Subtotal</Text>
                  <Text style={styles.summaryValue}>৳{subtotal}</Text>
                </View>

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Delivery Fee</Text>
                  <Text style={styles.summaryValue}>৳{deliveryFee}</Text>
                </View>

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Service Fee</Text>
                  <Text style={styles.summaryValue}>৳{serviceFee}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.summaryRow}>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalValue}>৳{grandTotal}</Text>
                </View>
              </View>
            </ScrollView>

            <View style={styles.bottomBar}>
              <View>
                <Text style={styles.bottomLabel}>Total Payment</Text>
                <Text style={styles.bottomTotal}>৳{grandTotal}</Text>
              </View>

              <Pressable style={styles.orderBtn} onPress={handlePlaceOrder}>
                <Text style={styles.orderBtnText}>Place Order</Text>
              </Pressable>
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f6f6f6",
  },
  wrapper: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 14,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#20263a",
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: "#8b90a1",
    fontWeight: "500",
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 12,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  cardLeft: {
    marginRight: 12,
  },
  foodImage: {
    width: 88,
    height: 88,
    borderRadius: 18,
    backgroundColor: "#dbe3ec",
  },
  imagePlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 18,
    backgroundColor: "#dbe3ec",
    alignItems: "center",
    justifyContent: "center",
  },
  cardMiddle: {
    flex: 1,
    minWidth: 0,
  },
  foodName: {
    fontSize: 16,
    fontWeight: "800",
    color: "#20263a",
  },
  restaurantText: {
    marginTop: 4,
    fontSize: 13,
    color: "#8b90a1",
    fontWeight: "500",
  },
  foodPrice: {
    marginTop: 8,
    fontSize: 17,
    fontWeight: "800",
    color: "#111827",
  },
  qtyRow: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyBtnActive: {
    backgroundColor: "#ff7a1a",
  },
  qtyText: {
    minWidth: 34,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "800",
    color: "#20263a",
  },
  cardRight: {
    alignItems: "flex-end",
    justifyContent: "space-between",
    minHeight: 88,
    marginLeft: 10,
  },
  deleteBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#fff1f2",
    alignItems: "center",
    justifyContent: "center",
  },
  itemTotal: {
    marginTop: 32,
    fontSize: 16,
    fontWeight: "900",
    color: "#20263a",
  },
  summaryCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    marginTop: 8,
    marginBottom: 18,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    color: "#6b7280",
    fontWeight: "600",
  },
  summaryValue: {
    fontSize: 15,
    color: "#20263a",
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 4,
  },
  totalLabel: {
    fontSize: 17,
    color: "#111827",
    fontWeight: "800",
  },
  totalValue: {
    fontSize: 20,
    color: "#ff7a1a",
    fontWeight: "900",
  },
  bottomBar: {
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    backgroundColor: "#fff",
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  bottomLabel: {
    fontSize: 12,
    color: "#8b90a1",
    fontWeight: "600",
  },
  bottomTotal: {
    marginTop: 4,
    fontSize: 22,
    color: "#111827",
    fontWeight: "900",
  },
  orderBtn: {
    minWidth: 150,
    height: 54,
    paddingHorizontal: 22,
    borderRadius: 18,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  orderBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  emptyIconBox: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    marginTop: 20,
    fontSize: 22,
    fontWeight: "800",
    color: "#20263a",
  },
  emptySub: {
    marginTop: 8,
    textAlign: "center",
    fontSize: 14,
    color: "#8b90a1",
    lineHeight: 22,
  },
  browseBtn: {
    marginTop: 22,
    backgroundColor: "#ff7a1a",
    height: 52,
    paddingHorizontal: 28,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  browseBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
});