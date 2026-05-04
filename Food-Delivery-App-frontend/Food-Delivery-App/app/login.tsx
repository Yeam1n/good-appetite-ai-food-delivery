import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getToken, getUserRole } from "../lib/storage";

type RoleType = "customer" | "owner";
type ProviderType = "phone" | "email" | "apple" | "google" | "facebook";

export default function LoginScreen() {
  const [selectedRole, setSelectedRole] = useState<RoleType>("customer");

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const redirectIfLoggedIn = async () => {
        try {
          const token = await getToken();
          const role = await getUserRole();

          if (!isActive) return;

          if (token) {
            if (role === "ROLE_RESTAURANT_OWNER") {
              router.replace("/owner/(tabs)/dashboard");
              return;
            }

            router.replace("/(tabs)/home");
          }
        } catch (error) {
          console.log("LOGIN GUARD ERROR:", error);
        }
      };

      redirectIfLoggedIn();

      return () => {
        isActive = false;
      };
    }, [])
  );

  const isComingSoonProvider = (provider: ProviderType) => {
    return (
      provider === "phone" ||
      provider === "apple" ||
      provider === "google" ||
      provider === "facebook"
    );
  };

  const goToAuthDetails = (provider: ProviderType) => {
    if (isComingSoonProvider(provider)) {
      return;
    }

    router.push({
      pathname: "/auth-details",
      params: {
        mode: "login",
        role: selectedRole,
        provider,
      },
    });
  };

  const goToSuperAdminLogin = () => {
    router.push("/super-admin-login");
  };

  const renderComingSoonBadge = () => (
    <View style={styles.comingSoonBadge}>
      <Text style={styles.comingSoonText}>Coming soon</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#dc2626" />
          </Pressable>

          <Pressable onLongPress={goToSuperAdminLogin} delayLongPress={800}>
            <Image
              source={require("../assets/images/good_appetite.jpeg")}
              style={styles.logo}
              resizeMode="contain"
            />
          </Pressable>

          <Image
            source={require("../assets/images/food_1.png")}
            style={styles.floatBurger}
            resizeMode="contain"
          />
          <Image
            source={require("../assets/images/food_4.png")}
            style={styles.floatPizza}
            resizeMode="contain"
          />
          <Image
            source={require("../assets/images/food_3.png")}
            style={styles.floatFries}
            resizeMode="contain"
          />
          <Image
            source={require("../assets/images/food_6.png")}
            style={styles.floatNoodles}
            resizeMode="contain"
          />

          <Text style={styles.title}>Log in</Text>
          <Text style={styles.subTitle}>
            Select your preferred method to continue
          </Text>
        </View>

        <View style={styles.content}>
          <View style={styles.roleWrap}>
            <Pressable
              style={[
                styles.roleBtn,
                selectedRole === "customer" && styles.roleBtnActive,
              ]}
              onPress={() => setSelectedRole("customer")}
            >
              <Ionicons
                name="person-outline"
                size={18}
                color={selectedRole === "customer" ? "#fff" : "#20263a"}
              />
              <Text
                style={[
                  styles.roleBtnText,
                  selectedRole === "customer" && styles.roleBtnTextActive,
                ]}
              >
                Customer
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.roleBtn,
                selectedRole === "owner" && styles.roleBtnActive,
              ]}
              onPress={() => setSelectedRole("owner")}
            >
              <Ionicons
                name="restaurant-outline"
                size={18}
                color={selectedRole === "owner" ? "#fff" : "#20263a"}
              />
              <Text
                style={[
                  styles.roleBtnText,
                  selectedRole === "owner" && styles.roleBtnTextActive,
                ]}
              >
                Restaurant Owner
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.optionBtn}
            onPress={() => goToAuthDetails("phone")}
            disabled={isComingSoonProvider("phone")}
          >
            <View style={styles.optionLeft}>
              <Ionicons name="call-outline" size={28} color="#111827" />
              <Text style={styles.optionText}>
                {selectedRole === "customer"
                  ? "Log in with phone number"
                  : "Owner login with phone number"}
              </Text>
            </View>
            {renderComingSoonBadge()}
          </Pressable>

          <Pressable
            style={styles.optionBtn}
            onPress={() => goToAuthDetails("email")}
          >
            <View style={styles.optionLeft}>
              <Ionicons name="mail-outline" size={28} color="#ef4444" />
              <Text style={styles.optionText}>Continue with Email</Text>
            </View>
          </Pressable>

          <Pressable
            style={styles.optionBtn}
            onPress={() => goToAuthDetails("apple")}
            disabled={isComingSoonProvider("apple")}
          >
            <View style={styles.optionLeft}>
              <Ionicons name="logo-apple" size={28} color="#111827" />
              <Text style={styles.optionText}>Continue with Apple</Text>
            </View>
            {renderComingSoonBadge()}
          </Pressable>

          <Pressable
            style={styles.optionBtn}
            onPress={() => goToAuthDetails("google")}
            disabled={isComingSoonProvider("google")}
          >
            <View style={styles.optionLeft}>
              <Ionicons name="logo-google" size={28} color="#4285F4" />
              <Text style={styles.optionText}>Continue with Google</Text>
            </View>
            {renderComingSoonBadge()}
          </Pressable>

          <Pressable
            style={styles.optionBtn}
            onPress={() => goToAuthDetails("facebook")}
            disabled={isComingSoonProvider("facebook")}
          >
            <View style={styles.optionLeft}>
              <Ionicons name="logo-facebook" size={28} color="#1877F2" />
              <Text style={styles.optionText}>Continue with Facebook</Text>
            </View>
            {renderComingSoonBadge()}
          </Pressable>

          <Pressable
            style={styles.forgotBtn}
            onPress={() => router.push("/forgot")}
          >
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </Pressable>

          <View style={styles.bottomTextWrap}>
            <Text style={styles.bottomText}>Don't have an account? </Text>
            <Pressable onPress={() => router.push("/signup")}>
              <Text style={styles.bottomLink}>Sign up</Text>
            </Pressable>
          </View>

          <View style={styles.divider} />

          <Text style={styles.policyText}>
            By signing up you agree to our{" "}
            <Text style={styles.policyLink}>Terms and Conditions</Text> and{" "}
            <Text style={styles.policyLink}>Privacy Policy</Text>.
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
    paddingBottom: 40,
  },
  hero: {
    backgroundColor: "#fbf2f4",
    borderBottomLeftRadius: 140,
    borderBottomRightRadius: 140,
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 36,
    position: "relative",
  },
  backBtn: {
    position: "absolute",
    top: 18,
    left: 18,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 170,
    height: 170,
    marginTop: 36,
  },
  floatBurger: {
    position: "absolute",
    top: 54,
    right: 74,
    width: 72,
    height: 72,
  },
  floatPizza: {
    position: "absolute",
    right: 34,
    top: 158,
    width: 68,
    height: 68,
  },
  floatFries: {
    position: "absolute",
    left: 28,
    top: 178,
    width: 72,
    height: 72,
  },
  floatNoodles: {
    position: "absolute",
    right: 26,
    top: 96,
    width: 68,
    height: 68,
  },
  title: {
    marginTop: 6,
    fontSize: 30,
    fontWeight: "800",
    color: "#000",
  },
  subTitle: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: "500",
    color: "#111827",
    textAlign: "center",
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 24,
  },
  roleWrap: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  roleBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  roleBtnActive: {
    backgroundColor: "#dc2626",
    borderColor: "#dc2626",
  },
  roleBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#20263a",
  },
  roleBtnTextActive: {
    color: "#fff",
  },
  optionBtn: {
    minHeight: 74,
    borderRadius: 37,
    borderWidth: 1.5,
    borderColor: "#cfd5dc",
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 12,
  },
  optionText: {
    marginLeft: 18,
    fontSize: 18,
    fontWeight: "700",
    color: "#20263a",
    flexShrink: 1,
  },
  comingSoonBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#fff4eb",
    borderWidth: 1,
    borderColor: "#ffd9bf",
  },
  comingSoonText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#ff7a1a",
  },
  forgotBtn: {
    alignSelf: "flex-end",
    marginTop: 2,
    marginBottom: 6,
  },
  forgotText: {
    fontSize: 14,
    color: "#dc2626",
    fontWeight: "700",
  },
  bottomTextWrap: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  bottomText: {
    fontSize: 16,
    color: "#20263a",
    fontWeight: "500",
  },
  bottomLink: {
    fontSize: 16,
    color: "#dc2626",
    fontWeight: "800",
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginHorizontal: 80,
    marginTop: 16,
    marginBottom: 18,
  },
  policyText: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 24,
    color: "#20263a",
    fontWeight: "500",
    paddingHorizontal: 16,
  },
  policyLink: {
    color: "#dc2626",
    fontWeight: "800",
  },
});