import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useWithdraw,
  type WithdrawMethod,
} from "../../store/WithdrawContext";

const withdrawMethods: {
  key: WithdrawMethod;
  label: string;
  thumb: any;
  preview: any;
}[] = [
  {
    key: "bKash",
    label: "bKash",
    thumb: require("../../assets/payment/Bkash-icon.png"),
    preview: require("../../assets/payment/Bkash-icon.png"),
  },
  {
    key: "Nagad",
    label: "Nagad",
    thumb: require("../../assets/payment/Nagad-icon.png"),
    preview: require("../../assets/payment/Nagad-icon.png"),
  },
  {
    key: "Rocket",
    label: "Rocket",
    thumb: require("../../assets/payment/rocket-icon.png"),
    preview: require("../../assets/payment/rocket-icon.png"),
  },
  {
    key: "Visa",
    label: "Visa",
    thumb: require("../../assets/payment/visa-icon.png"),
    preview: require("../../assets/payment/visa-icon.png"),
  },
  {
    key: "Mastercard",
    label: "Mastercard",
    thumb: require("../../assets/payment/mastercard-icon.png"),
    preview: require("../../assets/payment/mastercard-icon.png"),
  },
];

export default function WithdrawScreen() {
  const {
    availableBalance,
    savedMethods,
    saveWithdrawMethod,
    requestWithdraw,
  } = useWithdraw();

  const [selectedMethod, setSelectedMethod] = useState<WithdrawMethod>("bKash");
  const [showForm, setShowForm] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [amount, setAmount] = useState("");
  const [holderName, setHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const selectedMethodData = withdrawMethods.find(
    (item) => item.key === selectedMethod
  );

  const selectedSavedMethod = savedMethods[selectedMethod];

  const isCard = selectedMethod === "Visa" || selectedMethod === "Mastercard";

  const isWallet =
    selectedMethod === "bKash" ||
    selectedMethod === "Nagad" ||
    selectedMethod === "Rocket";

  const emptyTitle = useMemo(() => {
    if (selectedMethod === "bKash") return "No bKash account added";
    if (selectedMethod === "Nagad") return "No Nagad account added";
    if (selectedMethod === "Rocket") return "No Rocket account added";
    if (selectedMethod === "Visa") return "No visa card added";
    if (selectedMethod === "Mastercard") return "No master card added";
    return "";
  }, [selectedMethod]);

  const emptySubtitle = useMemo(() => {
    if (selectedMethod === "bKash") {
      return "Add your bKash number to receive withdrawal";
    }
    if (selectedMethod === "Nagad") {
      return "Add your Nagad number to receive withdrawal";
    }
    if (selectedMethod === "Rocket") {
      return "Add your Rocket number to receive withdrawal";
    }
    if (selectedMethod === "Visa") {
      return "Add your visa card to receive withdrawal";
    }
    if (selectedMethod === "Mastercard") {
      return "Add your mastercard to receive withdrawal";
    }
    return "";
  }, [selectedMethod]);

  const resetMethodForm = () => {
    setHolderName("");
    setAccountNumber("");
    setExpiryDate("");
    setCvv("");
    setPhoneNumber("");
  };

  const handleAddNew = () => {
    setShowForm(true);
  };

  const handleSaveMethod = async () => {
    try {
      if (isCard) {
        if (
          !holderName.trim() ||
          !accountNumber.trim() ||
          !expiryDate.trim() ||
          !cvv.trim()
        ) {
          Alert.alert("Missing info", "Please complete card information.");
          return;
        }

        const cleanNumber = accountNumber.replace(/\s/g, "");
        const lastDigits = cleanNumber.slice(-4) || "0000";

        await saveWithdrawMethod(selectedMethod, {
          title: selectedMethod === "Mastercard" ? "Master Card" : "Visa Card",
          number: `************${lastDigits}`,
        });
      }

      if (isWallet) {
        if (!phoneNumber.trim()) {
          Alert.alert("Missing info", "Please enter wallet number.");
          return;
        }

        const lastDigits = phoneNumber.slice(-4) || "0000";

        await saveWithdrawMethod(selectedMethod, {
          title: selectedMethod,
          number: `********${lastDigits}`,
        });
      }

      setShowForm(false);
      resetMethodForm();
    } catch (error: any) {
      Alert.alert("Failed", error?.message || "Could not save withdraw method.");
    }
  };

  const handleWithdraw = async () => {
    try {
      const parsedAmount = Number(amount);

      if (!selectedSavedMethod) {
        Alert.alert("No method", "Please add a withdraw method first.");
        return;
      }

      if (!amount.trim() || !parsedAmount || parsedAmount <= 0) {
        Alert.alert("Invalid amount", "Please enter a valid amount.");
        return;
      }

      await requestWithdraw({
        method: selectedMethod,
        amount: parsedAmount,
      });

      setShowSuccessModal(true);
    } catch (error: any) {
      Alert.alert("Failed", error?.message || "Withdraw failed.");
    }
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    setAmount("");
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

          <Text style={styles.headerTitle}>Withdraw</Text>

          <View style={{ width: 44 }} />
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceValue}>
            ৳{availableBalance.toFixed(2)}
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.methodsRow}
        >
          {withdrawMethods.map((method) => {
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
          {selectedSavedMethod ? (
            <View style={styles.savedBox}>
              <Text style={styles.savedTitle}>{selectedSavedMethod.title}</Text>

              <View style={styles.savedRow}>
                {selectedMethodData ? (
                  <Image
                    source={selectedMethodData.thumb}
                    style={styles.savedThumb}
                    resizeMode="contain"
                  />
                ) : null}

                <Text style={styles.savedNumber}>
                  {selectedSavedMethod.number}
                </Text>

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

              <Text style={styles.cardTitle}>{emptyTitle}</Text>
              <Text style={styles.cardSubTitle}>{emptySubtitle}</Text>
            </>
          )}
        </View>

        <View style={styles.amountCard}>
          <Text style={styles.inputLabel}>WITHDRAW AMOUNT (৳)</Text>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            style={styles.input}
            placeholder="Enter amount in ৳"
            placeholderTextColor="#9ca3af"
            keyboardType="numeric"
          />
        </View>

        <Pressable style={styles.addNewBtn} onPress={handleAddNew}>
          <Ionicons name="add" size={24} color="#ff7a1a" />
          <Text style={styles.addNewText}>
            {selectedSavedMethod ? "CHANGE METHOD" : "ADD NEW"}
          </Text>
        </Pressable>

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
              <Text style={styles.saveMethodBtnText}>SAVE METHOD</Text>
            </Pressable>
          </View>
        ) : null}

        <Pressable style={styles.confirmBtn} onPress={handleWithdraw}>
          <Text style={styles.confirmBtnText}>WITHDRAW NOW</Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={closeSuccessModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.successCard}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark" size={34} color="#fff" />
            </View>

            <Text style={styles.successTitle}>Withdraw Successful</Text>

            <Text style={styles.successAmount}>৳{amount || "0.00"}</Text>

            <Text style={styles.successSub}>
              Your withdrawal request has been submitted successfully.
            </Text>

            <View style={styles.successInfoBox}>
              <View style={styles.successInfoRow}>
                <Text style={styles.successInfoLabel}>Method</Text>
                <Text style={styles.successInfoValue}>{selectedMethod}</Text>
              </View>

              <View style={styles.successInfoRow}>
                <Text style={styles.successInfoLabel}>Status</Text>
                <Text style={styles.successInfoValue}>Processing</Text>
              </View>
            </View>

            <Pressable style={styles.doneBtn} onPress={closeSuccessModal}>
              <Text style={styles.doneBtnText}>DONE</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
    marginBottom: 22,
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
  balanceCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },
  balanceLabel: {
    color: "#9ca3af",
    fontSize: 14,
    fontWeight: "600",
  },
  balanceValue: {
    color: "#20263a",
    fontSize: 34,
    fontWeight: "900",
    marginTop: 6,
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
    lineHeight: 24,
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
  amountCard: {
    marginTop: 20,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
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
  confirmBtn: {
    marginTop: 24,
    height: 70,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(17, 24, 39, 0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  successCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 28,
    padding: 24,
    alignItems: "center",
  },
  successIcon: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: "#22c55e",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#20263a",
  },
  successAmount: {
    marginTop: 10,
    fontSize: 34,
    fontWeight: "900",
    color: "#ff7a1a",
  },
  successSub: {
    marginTop: 12,
    textAlign: "center",
    color: "#6b7280",
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 22,
  },
  successInfoBox: {
    marginTop: 18,
    width: "100%",
    backgroundColor: "#f8fafc",
    borderRadius: 18,
    padding: 16,
  },
  successInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  successInfoLabel: {
    color: "#6b7280",
    fontSize: 14,
    fontWeight: "600",
  },
  successInfoValue: {
    color: "#20263a",
    fontSize: 14,
    fontWeight: "800",
  },
  doneBtn: {
    marginTop: 22,
    width: "100%",
    height: 58,
    borderRadius: 16,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  doneBtnText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
  },
});