import { AntDesign, Feather, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAddress } from "../../context/AddressContext";
import { useProfile } from "../../context/ProfileContext";

export default function PersonalInfoScreen() {
  const { profile } = useProfile();
  const { primaryAddress } = useAddress();

  const addressLine =
    profile.address?.trim() ||
    primaryAddress?.fullAddress?.trim() ||
    "No address added yet";

  const cityLine =
    profile.city?.trim() || primaryAddress?.city?.trim() || "No city added yet";

  const postalLine =
    profile.postalCode?.trim() ||
    primaryAddress?.postalCode?.trim() ||
    "No postal code added yet";

  const isProfileComplete = useMemo(() => {
    const hasBasicInfo =
      !!profile.name.trim() && !!profile.email.trim() && !!profile.phone.trim();

    const hasLocationInfo =
      !!profile.address.trim() ||
      !!profile.city.trim() ||
      !!primaryAddress?.fullAddress?.trim() ||
      !!primaryAddress?.city?.trim();

    return hasBasicInfo && hasLocationInfo;
  }, [profile, primaryAddress]);

  const handleBack = () => {
    router.replace("/(tabs)/account");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.topButton} onPress={handleBack}>
            <Ionicons name="chevron-back" size={22} color="#111827" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Personal Info</Text>

          <TouchableOpacity onPress={() => router.push("/profile/edit-profile")}>
            <Text style={styles.editText}>EDIT</Text>
          </TouchableOpacity>
        </View>

        {!isProfileComplete ? (
          <View style={styles.noticeBox}>
            <Ionicons name="alert-circle-outline" size={18} color="#ff7a1a" />
            <Text style={styles.noticeText}>
              Complete your personal information before placing an order.
            </Text>
          </View>
        ) : null}

        <View style={styles.profileRow}>
          <Image source={profile.image} style={styles.avatar} />
          <View style={styles.profileTextWrap}>
            <Text style={styles.userName}>{profile.name || "Guest User"}</Text>
            <Text style={styles.userSubtitle}>
              {profile.bio || "Add a short bio"}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <View style={styles.iconCircle}>
              <Feather name="user" size={18} color="#FF7A45" />
            </View>
            <View style={styles.valueWrap}>
              <Text style={styles.label}>FULL NAME</Text>
              <Text style={styles.value}>{profile.name || "Not added"}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.iconCircle}>
              <AntDesign name="mail" size={18} color="#4F46E5" />
            </View>
            <View style={styles.valueWrap}>
              <Text style={styles.label}>EMAIL</Text>
              <Text style={styles.value}>{profile.email || "Not added"}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.iconCircle}>
              <Feather name="phone" size={18} color="#3B82F6" />
            </View>
            <View style={styles.valueWrap}>
              <Text style={styles.label}>PHONE NUMBER</Text>
              <Text style={styles.value}>{profile.phone || "Not added"}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.iconCircle}>
              <Ionicons
                name="document-text-outline"
                size={18}
                color="#F59E0B"
              />
            </View>
            <View style={styles.valueWrap}>
              <Text style={styles.label}>BIO</Text>
              <Text style={styles.value}>{profile.bio || "Not added"}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.iconCircle}>
              <Ionicons name="location-outline" size={18} color="#10B981" />
            </View>
            <View style={styles.valueWrap}>
              <Text style={styles.label}>ADDRESS</Text>
              <Text style={styles.value}>{addressLine}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.iconCircle}>
              <Ionicons name="business-outline" size={18} color="#6366F1" />
            </View>
            <View style={styles.valueWrap}>
              <Text style={styles.label}>CITY</Text>
              <Text style={styles.value}>{cityLine}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.iconCircle}>
              <Ionicons name="mail-open-outline" size={18} color="#EC4899" />
            </View>
            <View style={styles.valueWrap}>
              <Text style={styles.label}>POSTAL CODE</Text>
              <Text style={styles.value}>{postalLine}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 30,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  topButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#ECEFF3",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "600",
    color: "#111827",
    flex: 1,
    marginLeft: 14,
  },
  editText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FF7A45",
    textDecorationLine: "underline",
  },
  noticeBox: {
    marginBottom: 18,
    borderRadius: 14,
    backgroundColor: "#fff4eb",
    borderWidth: 1,
    borderColor: "#ffd6bf",
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  noticeText: {
    marginLeft: 8,
    fontSize: 13,
    color: "#b45309",
    fontWeight: "600",
    flex: 1,
    lineHeight: 18,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#F2B9A0",
  },
  profileTextWrap: {
    marginLeft: 20,
    flex: 1,
  },
  userName: {
    fontSize: 30,
    fontWeight: "700",
    color: "#2F3142",
    marginBottom: 6,
  },
  userSubtitle: {
    fontSize: 18,
    color: "#A0A4B8",
  },
  card: {
    backgroundColor: "#EEEEEE",
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginVertical: 10,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F8F8F8",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  valueWrap: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#2F3142",
    letterSpacing: 0.8,
  },
  value: {
    fontSize: 18,
    color: "#6B7280",
    marginTop: 4,
    lineHeight: 24,
  },
});