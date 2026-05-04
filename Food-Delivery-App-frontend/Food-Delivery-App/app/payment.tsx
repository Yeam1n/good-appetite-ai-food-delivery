import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAddress } from "../context/AddressContext";
import { useProfile } from "../context/ProfileContext";
import { getCart } from "../lib/services/cartService";
import { createOrderAPI } from "../lib/services/orderService";
import {
  usePaymentMethods,
  type PaymentMethodType,
} from "../store/PaymentMethodContext";

const paymentMethods: {
  key: PaymentMethodType;
  label: string;
  thumb: any;
  preview: any;
}[] = [
    {
      key: "Cash",
      label: "Cash",
      thumb: require("../assets/payment/cash-icon.png"),
      preview: require("../assets/payment/cash-icon.png"),
    },
    {
      key: "Visa",
      label: "Visa",
      thumb: require("../assets/payment/visa-icon.png"),
      preview: require("../assets/payment/visa-logo.png"),
    },
    {
      key: "Mastercard",
      label: "Mastercard",
      thumb: require("../assets/payment/mastercard-icon.png"),
      preview: require("../assets/payment/mastercard-logo.png"),
    },
    {
      key: "bKash",
      label: "bKash",
      thumb: require("../assets/payment/Bkash-icon.png"),
      preview: require("../assets/payment/bkash-logo.png"),
    },
    {
      key: "Rocket",
      label: "Rocket",
      thumb: require("../assets/payment/rocket-icon.png"),
      preview: require("../assets/payment/rocket-logo.png"),
    },
    {
      key: "Nagad",
      label: "Nagad",
      thumb: require("../assets/payment/Nagad-icon.png"),
      preview: require("../assets/payment/Nagad-logo.png"),
    },
  ];

type BackendCartItem = {
  id: number;
  quantity: number;
  totalPrice?: number;
  food?: {
    id: number;
    name: string;
    price: number;
    restaurant?: {
      id?: number;
      name?: string;
    };
  };
};

type BackendCart = {
  id?: number;
  total?: number;
  items?: BackendCartItem[];
};

export default function PaymentScreen() {
  const { savedPayments, savePaymentMethod } = usePaymentMethods();
  const { isProfileComplete, profile } = useProfile();
  const { hasAddress, primaryAddress } = useAddress();

  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethodType>("Mastercard");
  const [showForm, setShowForm] = useState(false);
  const [cart, setCart] = useState<BackendCart | null>(null);
  const [loadingCart, setLoadingCart] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [holderName, setHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  useEffect(() => {
    const loadCart = async () => {
      try {
        setLoadingCart(true);
        const data = await getCart();
        setCart(data || null);
      } catch (error) {
        console.log("GET CART IN PAYMENT ERROR:", error);
        setCart({ items: [] });
      } finally {
        setLoadingCart(false);
      }
    };

    loadCart();
  }, []);

  const cartItems = cart?.items || [];

  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      const price = Number(item?.food?.price ?? 0);
      const qty = Number(item?.quantity ?? 0);
      return sum + price * qty;
    }, 0);
  }, [cartItems]);

  const deliveryFee = cartItems.length > 0 ? 40 : 0;
  const serviceFee = cartItems.length > 0 ? 10 : 0;
  const total = subtotal + deliveryFee + serviceFee;

  const selectedMethodData = paymentMethods.find(
    (item) => item.key === selectedMethod
  );

  const selectedPayment = savedPayments[selectedMethod];

  const isCard = selectedMethod === "Visa" || selectedMethod === "Mastercard";

  const isWallet =
    selectedMethod === "bKash" ||
    selectedMethod === "Rocket" ||
    selectedMethod === "Nagad";

  const isCash = selectedMethod === "Cash";

  const noMethodTitle = useMemo(() => {
    if (selectedMethod === "Cash") return "Cash on Delivery";
    if (selectedMethod === "Visa") return "No visa card added";
    if (selectedMethod === "Mastercard") return "No master card added";
    if (selectedMethod === "bKash") return "No bKash account added";
    if (selectedMethod === "Rocket") return "No Rocket account added";
    if (selectedMethod === "Nagad") return "No Nagad account added";
    return "";
  }, [selectedMethod]);

  const noMethodSubtitle = useMemo(() => {
    if (selectedMethod === "Cash") {
      return "You can pay with cash after delivery";
    }
    if (selectedMethod === "Visa") {
      return "You can add a visa card and save it for later";
    }
    if (selectedMethod === "Mastercard") {
      return "You can add a mastercard and save it for later";
    }
    if (selectedMethod === "bKash") {
      return "You can add a bKash account and save it";
    }
    if (selectedMethod === "Rocket") {
      return "You can add a Rocket account and save it";
    }
    if (selectedMethod === "Nagad") {
      return "You can add a Nagad account and save it";
    }
    return "";
  }, [selectedMethod]);

  const resetForm = () => {
    setHolderName("");
    setAccountNumber("");
    setExpiryDate("");
    setCvv("");
    setPhoneNumber("");
  };

  const handleAddNew = () => {
    if (isCash) return;
    setShowForm(true);
  };

  const handleSaveMethod = () => {
    if (isCard) {
      if (!holderName || !accountNumber || !expiryDate || !cvv) return;

      const cleanNumber = accountNumber.replace(/\s/g, "");
      const lastDigits = cleanNumber.slice(-3) || "000";

      savePaymentMethod({
        key: selectedMethod,
        title: selectedMethod === "Mastercard" ? "Master Card" : "Visa Card",
        number: `************${lastDigits}`,
      });
    }

    if (isWallet) {
      if (!phoneNumber) return;

      const lastDigits = phoneNumber.slice(-4) || "0000";

      savePaymentMethod({
        key: selectedMethod,
        title: selectedMethod,
        number: `********${lastDigits}`,
      });
    }

    setShowForm(false);
    resetForm();
  };

  const orderItems = cartItems
    .slice(0, 4)
    .map((item) => `${item.quantity}x ${item?.food?.name || "Food"}`);

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      Alert.alert("Cart Empty", "Add some food before placing an order.");
      return;
    }

    if (!isProfileComplete) {
      Alert.alert(
        "Complete Personal Info",
        "Please complete your personal information before placing an order.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Go Now",
            onPress: () => router.push("/profile/edit-profile"),
          },
        ]
      );
      return;
    }

    if (!hasAddress || !primaryAddress) {
      Alert.alert(
        "Add Delivery Address",
        "Please add your delivery address before placing an order.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Go Now",
            onPress: () => router.push("/profile/addresses"),
          },
        ]
      );
      return;
    }

    try {
      setPlacingOrder(true);

      const restaurantId = Number(cartItems[0]?.food?.restaurant?.id);

      if (!restaurantId) {
        Alert.alert("Order Failed", "Restaurant information not found.");
        return;
      }

      const orderPayload = {
        restaurantId: restaurantId,

        deliveryAddress: {
          streetAddress: primaryAddress.fullAddress || "",
          city: primaryAddress.city || "",
          state: "Dhaka",
          postalCode: primaryAddress.postalCode || "1200",
          country: "Bangladesh",
        },

        paymentMethod: selectedMethod === "Cash" ? "COD" : selectedMethod,

        transactionId: "",

        paymentStatus: selectedMethod === "Cash" ? "PENDING" : "PAID",
      };

      const response = await createOrderAPI(orderPayload);

      console.log("ORDER SUCCESS:", response);

      Alert.alert("Success", "Order placed successfully");

      router.replace("/profile/my-orders");
    } catch (error: any) {
      console.log("ORDER ERROR:", error);
      Alert.alert("Order Failed", error?.message || "Something went wrong");
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color="#20263a" />
          </Pressable>

          <Text style={styles.headerTitle}>Payment</Text>

          <Pressable
            style={styles.walletBtn}
            onPress={() => router.push("/profile/payment-method")}
          >
            <Ionicons name="wallet-outline" size={20} color="#ff7a1a" />
          </Pressable>
        </View>

        {!isProfileComplete ? (
          <Pressable
            style={styles.warningCard}
            onPress={() => router.push("/profile/edit-profile")}
          >
            <Ionicons name="alert-circle-outline" size={20} color="#ff7a1a" />
            <Text style={styles.warningText}>
              Complete your personal information before placing an order.
            </Text>
          </Pressable>
        ) : null}

        {!hasAddress || !primaryAddress ? (
          <Pressable
            style={styles.warningCard}
            onPress={() => router.push("/profile/addresses")}
          >
            <Ionicons name="location-outline" size={20} color="#ff7a1a" />
            <Text style={styles.warningText}>
              Add a delivery address before placing an order.
            </Text>
          </Pressable>
        ) : (
          <View style={styles.addressCard}>
            <Ionicons name="location-outline" size={20} color="#10b981" />
            <View style={styles.addressTextWrap}>
              <Text style={styles.addressLabel}>
                Deliver to {primaryAddress.label}
              </Text>
              <Text style={styles.addressValue}>
                {primaryAddress.fullAddress}
              </Text>
            </View>
          </View>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.methodsRow}
        >
          {paymentMethods.map((method) => {
            const active = selectedMethod === method.key;

            return (
              <Pressable
                key={method.key}
                style={styles.methodWrap}
                onPress={() => {
                  setSelectedMethod(method.key);
                  setShowForm(false);
                }}
              >
                <View
                  style={[
                    styles.methodIconBox,
                    active && styles.methodIconBoxActive,
                  ]}
                >
                  <Image
                    source={method.thumb}
                    style={styles.methodThumb}
                    resizeMode="contain"
                  />
                  {active ? (
                    <View style={styles.checkBadge}>
                      <Ionicons name="checkmark" size={16} color="#fff" />
                    </View>
                  ) : null}
                </View>
                <Text style={styles.methodLabel}>{method.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.paymentCard}>
          {selectedPayment ? (
            <View style={styles.savedBox}>
              <Text style={styles.savedTitle}>{selectedPayment.title}</Text>

              <View style={styles.savedRow}>
                {selectedMethodData ? (
                  <Image
                    source={selectedMethodData.thumb}
                    style={styles.savedThumb}
                    resizeMode="contain"
                  />
                ) : null}

                <Text style={styles.savedNumber}>{selectedPayment.number}</Text>

                <Ionicons
                  name="chevron-down"
                  size={18}
                  color="#20263a"
                  style={{ marginLeft: "auto" }}
                />
              </View>
            </View>
          ) : (
            <>
              <View style={styles.previewCard}>
                {selectedMethodData ? (
                  <Image
                    source={selectedMethodData.preview}
                    style={styles.previewImage}
                    resizeMode="contain"
                  />
                ) : null}
              </View>

              <Text style={styles.cardTitle}>{noMethodTitle}</Text>
              <Text style={styles.cardSubTitle}>{noMethodSubtitle}</Text>
            </>
          )}
        </View>

        {!isCash ? (
          <Pressable style={styles.addNewBtn} onPress={handleAddNew}>
            <Ionicons name="add" size={24} color="#ff7a1a" />
            <Text style={styles.addNewText}>ADD NEW</Text>
          </Pressable>
        ) : null}

        {showForm ? (
          <View style={styles.formCard}>
            {isCard ? (
              <>
                <Text style={styles.inputLabel}>CARD HOLDER NAME</Text>
                <TextInput
                  value={holderName}
                  onChangeText={setHolderName}
                  style={styles.input}
                  placeholder="Enter holder name"
                  placeholderTextColor="#9ca3af"
                />

                <Text style={styles.inputLabel}>CARD NUMBER</Text>
                <TextInput
                  value={accountNumber}
                  onChangeText={setAccountNumber}
                  style={styles.input}
                  placeholder="Enter card number"
                  placeholderTextColor="#9ca3af"
                  keyboardType="number-pad"
                />

                <View style={styles.formRow}>
                  <View style={styles.half}>
                    <Text style={styles.inputLabel}>EXPIRY</Text>
                    <TextInput
                      value={expiryDate}
                      onChangeText={setExpiryDate}
                      style={styles.input}
                      placeholder="MM/YY"
                      placeholderTextColor="#9ca3af"
                    />
                  </View>

                  <View style={styles.half}>
                    <Text style={styles.inputLabel}>CVV</Text>
                    <TextInput
                      value={cvv}
                      onChangeText={setCvv}
                      style={styles.input}
                      placeholder="CVV"
                      placeholderTextColor="#9ca3af"
                      keyboardType="number-pad"
                    />
                  </View>
                </View>
              </>
            ) : null}

            {isWallet ? (
              <>
                <Text style={styles.inputLabel}>
                  {selectedMethod.toUpperCase()} NUMBER
                </Text>
                <TextInput
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  style={styles.input}
                  placeholder={`Enter ${selectedMethod} number`}
                  placeholderTextColor="#9ca3af"
                  keyboardType="phone-pad"
                />
              </>
            ) : null}

            <Pressable style={styles.saveMethodBtn} onPress={handleSaveMethod}>
              <Text style={styles.saveMethodBtnText}>SAVE PAYMENT METHOD</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>TOTAL:</Text>
          <Text style={styles.totalAmount}>
            {loadingCart ? "Loading..." : `৳${total}`}
          </Text>
        </View>

        <Pressable
          style={styles.confirmBtn}
          onPress={handlePlaceOrder}
          disabled={placingOrder}
        >
          <Text style={styles.confirmBtnText}>
            {placingOrder ? "PROCESSING..." : "PAY & CONFIRM"}
          </Text>
        </Pressable>

        <View style={{ marginTop: 12 }}>
          <Text style={styles.orderPreviewText}>
            {orderItems[0] || ""}
            {orderItems[1] ? `, ${orderItems[1]}` : ""}
            {orderItems[2] ? `, ${orderItems[2]}` : ""}
            {orderItems[3] ? `, ${orderItems[3]}` : ""}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  container: {
    padding: 24,
    paddingBottom: 40,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 28,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    marginLeft: 16,
    fontSize: 20,
    fontWeight: "700",
    color: "#20263a",
  },
  walletBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#fff4eb",
    alignItems: "center",
    justifyContent: "center",
  },
  warningCard: {
    marginBottom: 14,
    borderRadius: 16,
    backgroundColor: "#fff4eb",
    borderWidth: 1,
    borderColor: "#ffd6bf",
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  warningText: {
    marginLeft: 10,
    color: "#b45309",
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "700",
    flex: 1,
  },
  addressCard: {
    marginBottom: 14,
    borderRadius: 16,
    backgroundColor: "#ecfdf3",
    borderWidth: 1,
    borderColor: "#b7ebc9",
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  addressTextWrap: {
    marginLeft: 10,
    flex: 1,
  },
  addressLabel: {
    color: "#065f46",
    fontSize: 13,
    fontWeight: "800",
  },
  addressValue: {
    marginTop: 4,
    color: "#065f46",
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
  methodsRow: {
    gap: 14,
    paddingBottom: 10,
  },
  methodWrap: {
    alignItems: "center",
  },
  methodIconBox: {
    width: 104,
    height: 88,
    borderRadius: 14,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  methodIconBoxActive: {
    borderWidth: 2,
    borderColor: "#ff7a1a",
    backgroundColor: "#fff",
  },
  methodThumb: {
    width: 54,
    height: 32,
  },
  methodLabel: {
    marginTop: 8,
    fontSize: 14,
    color: "#20263a",
    fontWeight: "500",
  },
  checkBadge: {
    position: "absolute",
    top: -10,
    right: -10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  paymentCard: {
    marginTop: 20,
    backgroundColor: "#f1f3f6",
    borderRadius: 20,
    padding: 22,
    alignItems: "center",
  },
  previewCard: {
    width: 240,
    height: 145,
    borderRadius: 18,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    overflow: "hidden",
  },
  previewImage: {
    width: 220,
    height: 130,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#20263a",
    textAlign: "center",
  },
  cardSubTitle: {
    marginTop: 10,
    fontSize: 14,
    color: "#6b7280",
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 26,
  },
  savedBox: {
    width: "100%",
    backgroundColor: "#e9edf2",
    borderRadius: 16,
    padding: 18,
  },
  savedTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#20263a",
    marginBottom: 14,
  },
  savedRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  savedThumb: {
    width: 34,
    height: 22,
  },
  savedNumber: {
    marginLeft: 12,
    color: "#4b5563",
    fontSize: 16,
    fontWeight: "500",
  },
  addNewBtn: {
    marginTop: 20,
    height: 72,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#d9dde5",
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addNewText: {
    color: "#ff7a1a",
    fontSize: 16,
    fontWeight: "800",
  },
  formCard: {
    marginTop: 20,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
  },
  inputLabel: {
    marginBottom: 8,
    marginTop: 12,
    fontSize: 13,
    fontWeight: "800",
    color: "#20263a",
    letterSpacing: 0.8,
  },
  input: {
    height: 54,
    borderRadius: 14,
    backgroundColor: "#eef2f6",
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#20263a",
  },
  formRow: {
    flexDirection: "row",
    gap: 12,
  },
  half: {
    flex: 1,
  },
  saveMethodBtn: {
    marginTop: 20,
    height: 56,
    borderRadius: 14,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  saveMethodBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },
  totalRow: {
    marginTop: 34,
    flexDirection: "row",
    alignItems: "center",
  },
  totalLabel: {
    color: "#a0a6c0",
    fontSize: 16,
    fontWeight: "500",
  },
  totalAmount: {
    marginLeft: 12,
    color: "#111827",
    fontSize: 30,
    fontWeight: "900",
  },
  confirmBtn: {
    marginTop: 26,
    height: 74,
    borderRadius: 18,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  confirmBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  orderPreviewText: {
    color: "#8b90a1",
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 20,
  },
});