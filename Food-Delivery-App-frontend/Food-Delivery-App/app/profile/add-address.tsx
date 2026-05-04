import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAddress } from "../../context/AddressContext";

export default function AddAddressScreen() {
  const { addAddress } = useAddress();

  const [fullAddress, setFullAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [phone, setPhone] = useState("");
  const [label, setLabel] = useState<"Home" | "Work" | "Other">("Home");

  const handleSave = async () => {
    await addAddress({
      label,
      fullAddress: fullAddress.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      phone: phone.trim(),
      isDefault: true,
    });

    router.back();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.mapArea}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </Pressable>

        <View style={styles.tooltipWrap}>
          <View style={styles.tooltip}>
            <Text style={styles.tooltipText}>Move to edit location</Text>
          </View>
          <View style={styles.pinDot} />
        </View>
      </View>

      <View style={styles.bottomSheet}>
        <Text style={styles.label}>ADDRESS</Text>
        <View style={styles.inputBox}>
          <Ionicons name="location" size={18} color="#6b7280" />
          <TextInput
            value={fullAddress}
            onChangeText={setFullAddress}
            style={styles.inputText}
            placeholder="Enter address"
            placeholderTextColor="#9ca3af"
          />
        </View>

        <Text style={styles.label}>CITY</Text>
        <TextInput
          value={city}
          onChangeText={setCity}
          style={styles.fullInput}
          placeholder="Enter city"
          placeholderTextColor="#9ca3af"
        />

        <Text style={styles.label}>POST CODE</Text>
        <TextInput
          value={postalCode}
          onChangeText={setPostalCode}
          style={styles.fullInput}
          placeholder="Post code"
          placeholderTextColor="#9ca3af"
        />

        <Text style={styles.label}>PHONE</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          style={styles.fullInput}
          placeholder="01XXXXXXXXX"
          placeholderTextColor="#9ca3af"
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>LABEL AS</Text>
        <View style={styles.labelRow}>
          {(["Home", "Work", "Other"] as const).map((item) => {
            const active = label === item;
            return (
              <Pressable
                key={item}
                style={[styles.labelBtn, active && styles.labelBtnActive]}
                onPress={() => setLabel(item)}
              >
                <Text
                  style={[
                    styles.labelBtnText,
                    active && styles.labelBtnTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>SAVE LOCATION</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  mapArea: {
    height: 295,
    backgroundColor: "#dbe3ea",
    padding: 24,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#313544",
    alignItems: "center",
    justifyContent: "center",
  },
  tooltipWrap: {
    alignItems: "center",
    marginTop: 58,
  },
  tooltip: {
    backgroundColor: "#313544",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  tooltipText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  pinDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#ff7a45",
    borderWidth: 4,
    borderColor: "#ffd2bf",
  },
  bottomSheet: {
    flex: 1,
    backgroundColor: "#f8f8f8",
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  label: {
    marginBottom: 10,
    marginTop: 14,
    fontSize: 14,
    fontWeight: "800",
    color: "#20263a",
    letterSpacing: 1,
  },
  inputBox: {
    height: 52,
    borderRadius: 14,
    backgroundColor: "#eef2f6",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  inputText: {
    flex: 1,
    fontSize: 14,
    color: "#20263a",
  },
  fullInput: {
    height: 52,
    borderRadius: 14,
    backgroundColor: "#eef2f6",
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#20263a",
  },
  labelRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  labelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
  },
  labelBtnActive: {
    backgroundColor: "#f59e0b",
  },
  labelBtnText: {
    color: "#20263a",
    fontSize: 16,
    fontWeight: "500",
  },
  labelBtnTextActive: {
    color: "#fff",
  },
  saveBtn: {
    marginTop: 32,
    height: 60,
    borderRadius: 16,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
  },
});