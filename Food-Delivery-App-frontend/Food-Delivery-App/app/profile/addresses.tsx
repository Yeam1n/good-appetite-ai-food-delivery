import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAddress, type AddressType } from "../../context/AddressContext";

export default function AddressesScreen() {
  const { addresses, addAddress, deleteAddress, setDefaultAddress } =
    useAddress();

  const [modalVisible, setModalVisible] = useState(false);
  const [label, setLabel] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [phone, setPhone] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  const resetForm = () => {
    setLabel("");
    setFullAddress("");
    setCity("");
    setPostalCode("");
    setPhone("");
    setIsDefault(false);
  };

  const handleSave = async () => {
    if (
      !label.trim() ||
      !fullAddress.trim() ||
      !city.trim() ||
      !postalCode.trim()
    ) {
      Alert.alert("Missing info", "Label, address, city, postal code fill up করো");
      return;
    }

    try {
      await addAddress({
        label: label.trim(),
        fullAddress: fullAddress.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
        phone: phone.trim(),
        isDefault,
      });

      resetForm();
      setModalVisible(false);
    } catch (error: any) {
      console.log("ADD ADDRESS ERROR:", error);
      Alert.alert("Failed", error?.message || "Could not save address");
    }
  };

  const handleDelete = (item: AddressType) => {
    Alert.alert("Delete Address", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteAddress(item.id);
          } catch (error: any) {
            console.log("DELETE ADDRESS ERROR:", error);
            Alert.alert("Failed", error?.message || "Could not delete address");
          }
        },
      },
    ]);
  };

  const handleSetDefault = async (id: string) => {
    try {
      await setDefaultAddress(id);
    } catch (error: any) {
      console.log("SET DEFAULT ADDRESS ERROR:", error);
      Alert.alert("Failed", error?.message || "Could not update address");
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

          <Text style={styles.headerTitle}>Addresses</Text>

          <Pressable
            style={styles.addBtnTop}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>
        </View>

        {addresses.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.labelWrap}>
                <Text style={styles.label}>{item.label}</Text>
                {item.isDefault ? (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultBadgeText}>Default</Text>
                  </View>
                ) : null}
              </View>

              <Pressable onPress={() => handleDelete(item)}>
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
              </Pressable>
            </View>

            <Text style={styles.addressText}>{item.fullAddress}</Text>

            <Text style={styles.metaText}>
              {item.city || "City not added"} •{" "}
              {item.postalCode || "Postal code not added"}
            </Text>

            {item.phone ? <Text style={styles.phoneText}>{item.phone}</Text> : null}

            {!item.isDefault ? (
              <Pressable
                style={styles.defaultBtn}
                onPress={() => handleSetDefault(item.id)}
              >
                <Text style={styles.defaultBtnText}>Set as Default</Text>
              </Pressable>
            ) : null}
          </View>
        ))}

        <Pressable
          style={styles.addNewButton}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add-circle-outline" size={20} color="#ff7a1a" />
          <Text style={styles.addNewButtonText}>Add New Address</Text>
        </Pressable>
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add New Address</Text>

            <Text style={styles.inputLabel}>Label</Text>
            <TextInput
              style={styles.input}
              placeholder="Home / Office"
              value={label}
              onChangeText={setLabel}
              placeholderTextColor="#9ca3af"
            />

            <Text style={styles.inputLabel}>Full Address</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Write full address"
              value={fullAddress}
              onChangeText={setFullAddress}
              multiline
              placeholderTextColor="#9ca3af"
            />

            <Text style={styles.inputLabel}>City</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter city"
              value={city}
              onChangeText={setCity}
              placeholderTextColor="#9ca3af"
            />

            <Text style={styles.inputLabel}>Postal Code</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter postal code"
              value={postalCode}
              onChangeText={setPostalCode}
              placeholderTextColor="#9ca3af"
              keyboardType="number-pad"
            />

            <Text style={styles.inputLabel}>Phone</Text>
            <TextInput
              style={styles.input}
              placeholder="01XXXXXXXXX"
              value={phone}
              onChangeText={setPhone}
              placeholderTextColor="#9ca3af"
              keyboardType="phone-pad"
            />

            <View style={styles.defaultRow}>
              <Text style={styles.defaultRowText}>Set as default</Text>
              <Switch value={isDefault} onValueChange={setIsDefault} />
            </View>

            <View style={styles.modalBtnRow}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => {
                  resetForm();
                  setModalVisible(false);
                }}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>

              <Pressable style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Save</Text>
              </Pressable>
            </View>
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
    paddingBottom: 120,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 26,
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
  addBtnTop: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  labelWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: "800",
    color: "#20263a",
  },
  defaultBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "#fff1e8",
  },
  defaultBadgeText: {
    color: "#ff7a1a",
    fontSize: 12,
    fontWeight: "700",
  },
  addressText: {
    marginTop: 10,
    color: "#4b5563",
    fontSize: 14,
    lineHeight: 22,
  },
  metaText: {
    marginTop: 8,
    color: "#6b7280",
    fontSize: 13,
    fontWeight: "600",
  },
  phoneText: {
    marginTop: 8,
    color: "#6b7280",
    fontSize: 13,
    fontWeight: "500",
  },
  defaultBtn: {
    marginTop: 12,
    alignSelf: "flex-start",
    backgroundColor: "#ff7a1a",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  defaultBtnText: {
    color: "#fff",
    fontWeight: "700",
  },
  addNewButton: {
    marginTop: 8,
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  addNewButtonText: {
    color: "#ff7a1a",
    fontSize: 16,
    fontWeight: "800",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 22,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#20263a",
    marginBottom: 14,
  },
  inputLabel: {
    marginTop: 12,
    marginBottom: 8,
    fontSize: 13,
    fontWeight: "800",
    color: "#20263a",
  },
  input: {
    backgroundColor: "#f3f5f8",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: "#20263a",
    fontSize: 15,
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  defaultRow: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  defaultRowText: {
    fontSize: 15,
    color: "#20263a",
    fontWeight: "600",
  },
  modalBtnRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
    marginBottom: 10,
  },
  cancelBtn: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnText: {
    color: "#20263a",
    fontWeight: "700",
    fontSize: 15,
  },
  saveBtn: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
  },
});