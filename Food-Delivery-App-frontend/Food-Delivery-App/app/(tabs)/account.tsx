import { Feather, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAddress } from "../../context/AddressContext";
import { useProfile } from "../../context/ProfileContext";
import { clearAuthSession } from "../../lib/storage";

const sectionOne = [
  {
    id: "1",
    title: "Personal Info",
    icon: <Ionicons name="person-outline" size={20} color="#ff7a1a" />,
    route: "/profile/personal-info",
  },
  {
    id: "2",
    title: "Addresses",
    icon: <Ionicons name="map-outline" size={20} color="#5b5eff" />,
    route: "/profile/addresses",
  },
  {
    id: "3",
    title: "My Orders",
    icon: <Ionicons name="receipt-outline" size={20} color="#ff7a1a" />,
    route: "/profile/my-orders",
  },
];

const sectionTwo = [
  {
    id: "4",
    title: "Cart",
    icon: <Ionicons name="cart-outline" size={20} color="#4da3ff" />,
    route: "/cart",
  },
  {
    id: "5",
    title: "Favourite",
    icon: <Ionicons name="heart-outline" size={20} color="#b14dff" />,
    route: "/profile/favourite",
  },
  {
    id: "6",
    title: "Notifications",
    icon: <Ionicons name="notifications-outline" size={20} color="#ff9f1a" />,
    route: "/profile/notifications",
  },
  {
    id: "7",
    title: "Payment Method",
    icon: <Ionicons name="card-outline" size={20} color="#4da3ff" />,
    route: "/profile/payment-method",
  },
];

const sectionThree = [
  {
    id: "8",
    title: "FAQs",
    icon: <Ionicons name="help-circle-outline" size={20} color="#ff7a1a" />,
    route: "/profile/faqs",
  },
  {
    id: "9",
    title: "User Reviews",
    icon: <Feather name="command" size={20} color="#35d4d4" />,
    route: "/profile/user-reviews",
  },
  {
    id: "10",
    title: "Settings",
    icon: <Ionicons name="settings-outline" size={20} color="#6a5cff" />,
    route: "/profile/settings",
  },
];

type MenuItem = {
  id: string;
  title: string;
  icon: React.ReactNode;
  route: string;
};

function MenuCard({ items }: { items: MenuItem[] }) {
  return (
    <View style={styles.card}>
      {items.map((item, index) => (
        <Pressable
          key={item.id}
          style={[
            styles.menuRow,
            index !== items.length - 1 && styles.menuRowBorder,
          ]}
          onPress={() => router.push(item.route as any)}
        >
          <View style={styles.menuLeft}>
            <View style={styles.iconCircle}>{item.icon}</View>
            <Text style={styles.menuText}>{item.title}</Text>
          </View>

          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </Pressable>
      ))}
    </View>
  );
}

export default function AccountScreen() {
  const { profile, clearProfileState } = useProfile();
  const { clearAddressState } = useAddress();

  const handleLogout = async () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          try {
            clearProfileState();
            clearAddressState();
            await clearAuthSession();
            router.replace("/login");
          } catch (error) {
            console.log("LOGOUT ERROR:", error);
            router.replace("/login");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable
            style={styles.topBtn}
            onPress={() => router.replace("/(tabs)/home")}
          >
            <Ionicons name="chevron-back" size={22} color="#20263a" />
          </Pressable>

          <Text style={styles.headerTitle}>Profile</Text>

          <Pressable style={styles.topBtn}>
            <Ionicons name="ellipsis-horizontal" size={22} color="#20263a" />
          </Pressable>
        </View>

        <View style={styles.profileRow}>
          <Image source={profile.image} style={styles.avatar} />

          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>
              {profile.name || "Guest User"}
            </Text>
            <Text style={styles.profileSubtitle}>
              {profile.bio || "Complete your profile information"}
            </Text>
          </View>
        </View>

        <MenuCard items={sectionOne} />
        <MenuCard items={sectionTwo} />
        <MenuCard items={sectionThree} />

        <View style={styles.card}>
          <Pressable style={styles.menuRow} onPress={handleLogout}>
            <View style={styles.menuLeft}>
              <View style={styles.iconCircle}>
                <MaterialIcons name="logout" size={20} color="#ff5a5f" />
              </View>
              <Text style={styles.menuText}>Log Out</Text>
            </View>

            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </Pressable>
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
    paddingBottom: 120,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 26,
  },
  topBtn: {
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
    fontSize: 18,
    fontWeight: "700",
    color: "#20263a",
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 28,
  },
  avatar: {
    width: 98,
    height: 98,
    borderRadius: 49,
    backgroundColor: "#f4c2aa",
  },
  profileInfo: {
    marginLeft: 18,
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "800",
    color: "#20263a",
  },
  profileSubtitle: {
    marginTop: 6,
    fontSize: 14,
    color: "#9ca3af",
    fontWeight: "500",
  },
  card: {
    backgroundColor: "#f1f3f6",
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 20,
  },
  menuRow: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  menuText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#20263a",
  },
});