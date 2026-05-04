import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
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
  usePaymentMethods,
  type PaymentMethodType,
} from "../../store/PaymentMethodContext";

const paymentIcons: Record<PaymentMethodType, any> = {
  Cash: require("../../assets/payment/cash-icon.png"),
  Visa: require("../../assets/payment/visa-icon.png"),
  Mastercard: require("../../assets/payment/mastercard-icon.png"),
  bKash: require("../../assets/payment/Bkash-icon.png"),
  Rocket: require("../../assets/payment/rocket-icon.png"),
  Nagad: require("../../assets/payment/Nagad-icon.png"),
};

export default function PaymentMethod() {
  const { savedPayments, removePaymentMethod } = usePaymentMethods();

  const methods = Object.values(savedPayments).filter(Boolean);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color="#111827" />
        </Pressable>

        <Text style={styles.title}>Payment Methods</Text>

        <View style={{ width: 42 }} />
      </View>

      {methods.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIconBox}>
            <Ionicons name="wallet-outline" size={62} color="#c8ced8" />
          </View>

          <Text style={styles.emptyTitle}>No payment method added</Text>
          <Text style={styles.emptySubText}>
            Add your card or mobile wallet from the payment page and it will
            appear here.
          </Text>

          <Pressable
            style={styles.goPaymentBtn}
            onPress={() => router.push("/payment")}
          >
            <Text style={styles.goPaymentBtnText}>Go to Payment</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {methods.map((method) => (
            <View key={method!.key} style={styles.card}>
              <View style={styles.leftPart}>
                <View style={styles.iconBox}>
                  <Image
                    source={paymentIcons[method!.key]}
                    style={styles.icon}
                    resizeMode="contain"
                  />
                </View>

                <View style={styles.textWrap}>
                  <Text style={styles.cardTitle}>{method!.title}</Text>
                  <Text style={styles.cardNumber}>{method!.number}</Text>
                </View>
              </View>

              <Pressable
                style={styles.deleteBtn}
                onPress={() => removePaymentMethod(method!.key)}
              >
                <Ionicons name="trash-outline" size={20} color="#ff7a1a" />
              </Pressable>
            </View>
          ))}

          <Pressable
            style={styles.addMoreBtn}
            onPress={() => router.push("/payment")}
          >
            <Ionicons name="add" size={20} color="#ff7a1a" />
            <Text style={styles.addMoreText}>Add More Payment Method</Text>
          </Pressable>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#ECEFF3",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  leftPart: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: "#FFF4EB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  icon: {
    width: 36,
    height: 24,
  },
  textWrap: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#20263A",
  },
  cardNumber: {
    marginTop: 6,
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  deleteBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFF4EB",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  addMoreBtn: {
    marginTop: 8,
    height: 58,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#FFD9BF",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addMoreText: {
    color: "#ff7a1a",
    fontSize: 15,
    fontWeight: "800",
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  emptyIconBox: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "#ECEFF3",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    marginTop: 22,
    fontSize: 24,
    fontWeight: "800",
    color: "#20263A",
    textAlign: "center",
  },
  emptySubText: {
    marginTop: 10,
    fontSize: 15,
    color: "#8B90A1",
    textAlign: "center",
    lineHeight: 23,
    paddingHorizontal: 10,
  },
  goPaymentBtn: {
    marginTop: 24,
    backgroundColor: "#ff7a1a",
    height: 54,
    paddingHorizontal: 28,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  goPaymentBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
});
