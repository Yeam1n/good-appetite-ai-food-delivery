import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProfile } from "../context/ProfileContext";
import { loginUser, registerUser } from "../lib/services/authService";
import { getOwnerRestaurantAnyStatus } from "../lib/services/ownerStatusService";
import { saveAuthSession } from "../lib/storage";

type RoleType = "customer" | "owner";
type ModeType = "login" | "signup";
type ProviderType = "phone" | "email" | "apple" | "google" | "facebook";

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

export default function AuthDetailsScreen() {
  const params = useLocalSearchParams<{
    mode?: ModeType;
    role?: RoleType;
    provider?: ProviderType;
  }>();

  const { reloadProfileForCurrentUser } = useProfile();

  const scrollRef = useRef<ScrollView>(null);
  const fieldPositions = useRef<Record<string, number>>({});

  const mode: ModeType = params.mode === "signup" ? "signup" : "login";
  const role: RoleType = params.role === "owner" ? "owner" : "customer";
  const provider: ProviderType =
    params.provider === "phone" ||
    params.provider === "email" ||
    params.provider === "apple" ||
    params.provider === "google" ||
    params.provider === "facebook"
      ? params.provider
      : "email";

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [secure, setSecure] = useState(true);
  const [secureConfirm, setSecureConfirm] = useState(true);
  const [loading, setLoading] = useState(false);

  const setFieldPosition = (key: string, y: number) => {
    fieldPositions.current[key] = y;
  };

  const scrollToField = (key: string) => {
    setTimeout(() => {
      const y = fieldPositions.current[key] ?? 0;
      scrollRef.current?.scrollTo({
        y: Math.max(0, y - (Platform.OS === "ios" ? 140 : 170)),
        animated: true,
      });
    }, 150);
  };

  const providerLabel = useMemo(() => {
    if (provider === "phone") return "Phone number";
    if (provider === "email") return "Email";
    if (provider === "apple") return "Apple";
    if (provider === "google") return "Google";
    return "Facebook";
  }, [provider]);

  const heading = useMemo(() => {
    return mode === "signup" ? "Complete Sign Up" : "Complete Log In";
  }, [mode]);

  const subHeading = useMemo(() => {
    return `Continue with ${providerLabel}`;
  }, [providerLabel]);

  const isComingSoonProvider =
    provider === "phone" ||
    provider === "apple" ||
    provider === "google" ||
    provider === "facebook";

  const showPhone = provider === "phone";
  const showEmail =
    provider === "email" ||
    provider === "apple" ||
    provider === "google" ||
    provider === "facebook";

  const trimmedPassword = password.trim();

  const passwordChecks = useMemo(() => {
    return [
      {
        key: "length",
        label: "At least 8 characters",
        passed: trimmedPassword.length >= 8,
      },
      {
        key: "uppercase",
        label: "One uppercase letter",
        passed: /[A-Z]/.test(trimmedPassword),
      },
      {
        key: "lowercase",
        label: "One lowercase letter",
        passed: /[a-z]/.test(trimmedPassword),
      },
      {
        key: "number",
        label: "One number",
        passed: /\d/.test(trimmedPassword),
      },
      {
        key: "special",
        label: "One special character",
        passed: /[^A-Za-z\d]/.test(trimmedPassword),
      },
    ];
  }, [trimmedPassword]);

  const allPasswordChecksPassed = passwordChecks.every((item) => item.passed);

  const passwordRulesText =
    "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.";

  const redirectAfterSuccessfulAuth = async (returnedRole?: string) => {
    if (returnedRole === "ROLE_RESTAURANT_OWNER") {
      try {
        const restaurant = await getOwnerRestaurantAnyStatus();

        if (restaurant?.status === "APPROVED") {
          router.replace("/owner/(tabs)/dashboard");
          return;
        }

        router.replace("/owner/setup-restaurant");
        return;
      } catch (error) {
        router.replace("/owner/setup-restaurant");
        return;
      }
    }

    await reloadProfileForCurrentUser();
    router.replace("/(tabs)/home");
  };

  const handleSubmit = async () => {
    const trimmedFullName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedConfirmPassword = confirmPassword.trim();

    if (isComingSoonProvider) {
      return;
    }

    if (mode === "signup" && !trimmedFullName) {
      Alert.alert("Missing info", "Please enter your full name");
      return;
    }

    if (showPhone && !trimmedPhone) {
      Alert.alert("Missing info", "Please enter your phone number");
      return;
    }

    if (showEmail && !trimmedEmail) {
      Alert.alert("Missing info", "Please enter your email");
      return;
    }

    if (!trimmedPassword) {
      Alert.alert("Missing info", "Please enter your password");
      return;
    }

    if (mode === "signup" && !PASSWORD_REGEX.test(trimmedPassword)) {
      Alert.alert("Weak password", passwordRulesText);
      return;
    }

    if (mode === "signup" && trimmedPassword !== trimmedConfirmPassword) {
      Alert.alert("Password mismatch", "Confirm password does not match");
      return;
    }

    try {
      setLoading(true);

      if (mode === "signup") {
        await registerUser({
          fullName: trimmedFullName,
          email: trimmedEmail,
          password: trimmedPassword,
          role: role === "owner" ? "ROLE_RESTAURANT_OWNER" : "ROLE_CUSTOMER",
          phone: trimmedPhone || null,
        });

        router.push({
          pathname: "/verify-code",
          params: {
            mode,
            role,
            provider,
            target: showPhone ? trimmedPhone : trimmedEmail,
            email: trimmedEmail,
          },
        });
        return;
      }

      const res = await loginUser({
        email: trimmedEmail,
        password: trimmedPassword,
      });

      const token = res?.jwt || res?.token || res?.accessToken;
      const returnedRole = res?.role;

      if (!token) {
        Alert.alert("Login failed", "Token not found in response");
        return;
      }

      await saveAuthSession(token, returnedRole || "");
      await redirectAfterSuccessfulAuth(returnedRole);
    } catch (error: any) {
      console.log("AUTH ERROR:", error);

      Alert.alert(
        mode === "signup" ? "Signup failed" : "Login failed",
        error?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  if (isComingSoonProvider) {
    return (
      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topRow}>
            <Pressable style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#20263a" />
            </Pressable>
          </View>

          <Text style={styles.title}>{heading}</Text>
          <Text style={styles.subTitle}>
            {subHeading} as {role === "owner" ? "restaurant owner" : "customer"}
          </Text>

          <View style={styles.noticeCard}>
            <View style={styles.noticeBadge}>
              <Text style={styles.noticeBadgeText}>Coming soon</Text>
            </View>

            <Text style={styles.noticeTitle}>
              {providerLabel} authentication is not available yet.
            </Text>

            <Text style={styles.noticeText}>
              For now, please use email to {mode === "signup" ? "sign up" : "log in"}.
            </Text>

            <Pressable
              style={styles.noticePrimaryBtn}
              onPress={() =>
                router.replace({
                  pathname: "/auth-details",
                  params: {
                    mode,
                    role,
                    provider: "email",
                  },
                })
              }
            >
              <Text style={styles.noticePrimaryBtnText}>Continue with Email</Text>
            </Pressable>

            <Pressable
              style={styles.noticeSecondaryBtn}
              onPress={() => router.replace(mode === "signup" ? "/signup" : "/login")}
            >
              <Text style={styles.noticeSecondaryBtnText}>Go Back</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={20}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={styles.topRow}>
            <Pressable style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#20263a" />
            </Pressable>
          </View>

          <Text style={styles.title}>{heading}</Text>
          <Text style={styles.subTitle}>
            {subHeading} as {role === "owner" ? "restaurant owner" : "customer"}
          </Text>

          <View style={styles.formCard}>
            {mode === "signup" ? (
              <>
                <Text style={styles.label}>FULL NAME</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor="#9ca3af"
                  value={fullName}
                  onChangeText={setFullName}
                  onLayout={(e) =>
                    setFieldPosition("fullName", e.nativeEvent.layout.y)
                  }
                  onFocus={() => scrollToField("fullName")}
                />
              </>
            ) : null}

            {showPhone ? (
              <>
                <Text style={styles.label}>PHONE NUMBER</Text>
                <TextInput
                  style={styles.input}
                  placeholder="01XXXXXXXXX"
                  placeholderTextColor="#9ca3af"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                  onLayout={(e) =>
                    setFieldPosition("phone", e.nativeEvent.layout.y)
                  }
                  onFocus={() => scrollToField("phone")}
                />
              </>
            ) : null}

            {showEmail ? (
              <>
                <Text style={styles.label}>EMAIL</Text>
                <TextInput
                  style={styles.input}
                  placeholder="example@gmail.com"
                  placeholderTextColor="#9ca3af"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                  onLayout={(e) =>
                    setFieldPosition("email", e.nativeEvent.layout.y)
                  }
                  onFocus={() => scrollToField("email")}
                />
              </>
            ) : null}

            <Text style={styles.label}>PASSWORD</Text>
            <View
              style={styles.passwordWrap}
              onLayout={(e) =>
                setFieldPosition("password", e.nativeEvent.layout.y)
              }
            >
              <TextInput
                style={styles.passwordInput}
                placeholder="••••••••"
                placeholderTextColor="#9ca3af"
                secureTextEntry={secure}
                value={password}
                onChangeText={setPassword}
                onFocus={() => scrollToField("password")}
              />
              <Pressable onPress={() => setSecure(!secure)}>
                <Ionicons
                  name={secure ? "eye-outline" : "eye-off-outline"}
                  size={22}
                  color="#6b7280"
                />
              </Pressable>
            </View>

            {mode === "signup" && !allPasswordChecksPassed ? (
              <View style={styles.passwordChecklist}>
                {passwordChecks.map((item) => (
                  <View key={item.key} style={styles.passwordRuleRow}>
                    <Ionicons
                      name={item.passed ? "checkmark-circle" : "ellipse-outline"}
                      size={18}
                      color={item.passed ? "#16a34a" : "#9ca3af"}
                    />
                    <Text
                      style={[
                        styles.passwordRuleText,
                        item.passed && styles.passwordRuleTextDone,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {mode === "signup" ? (
              <>
                <Text style={styles.label}>CONFIRM PASSWORD</Text>
                <View
                  style={styles.passwordWrap}
                  onLayout={(e) =>
                    setFieldPosition("confirmPassword", e.nativeEvent.layout.y)
                  }
                >
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="••••••••"
                    placeholderTextColor="#9ca3af"
                    secureTextEntry={secureConfirm}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    onFocus={() => scrollToField("confirmPassword")}
                  />
                  <Pressable onPress={() => setSecureConfirm(!secureConfirm)}>
                    <Ionicons
                      name={secureConfirm ? "eye-outline" : "eye-off-outline"}
                      size={22}
                      color="#6b7280"
                    />
                  </Pressable>
                </View>
              </>
            ) : null}

            {mode === "login" ? (
              <Pressable
                style={styles.forgotBtn}
                onPress={() => router.push("/forgot")}
              >
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </Pressable>
            ) : null}

            <Pressable
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              <Text style={styles.submitBtnText}>
                {loading
                  ? "Please wait..."
                  : mode === "signup"
                  ? "SEND VERIFICATION CODE"
                  : "LOG IN"}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safe: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  container: {
    padding: 22,
    paddingBottom: 120,
  },
  topRow: {
    marginBottom: 16,
  },
  backBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#111827",
  },
  subTitle: {
    marginTop: 8,
    fontSize: 15,
    color: "#6b7280",
    fontWeight: "500",
    lineHeight: 22,
  },
  formCard: {
    marginTop: 22,
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 18,
  },
  label: {
    marginTop: 12,
    marginBottom: 8,
    fontSize: 13,
    fontWeight: "800",
    color: "#20263a",
    letterSpacing: 0.8,
  },
  input: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 16,
    fontSize: 15,
    color: "#111827",
  },
  passwordWrap: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  passwordInput: {
    flex: 1,
    fontSize: 15,
    color: "#111827",
  },
  passwordChecklist: {
    marginTop: 12,
    gap: 8,
  },
  passwordRuleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  passwordRuleText: {
    marginLeft: 8,
    fontSize: 13,
    color: "#6b7280",
    fontWeight: "500",
  },
  passwordRuleTextDone: {
    color: "#16a34a",
    fontWeight: "700",
  },
  forgotBtn: {
    alignSelf: "flex-end",
    marginTop: 14,
  },
  forgotText: {
    color: "#dc2626",
    fontSize: 14,
    fontWeight: "700",
  },
  submitBtn: {
    marginTop: 22,
    height: 58,
    borderRadius: 18,
    backgroundColor: "#dc2626",
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },
  noticeCard: {
    marginTop: 22,
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 18,
  },
  noticeBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#fff4eb",
    borderWidth: 1,
    borderColor: "#ffd9bf",
  },
  noticeBadgeText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#ff7a1a",
  },
  noticeTitle: {
    marginTop: 16,
    fontSize: 22,
    fontWeight: "800",
    color: "#20263a",
    lineHeight: 30,
  },
  noticeText: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 24,
    color: "#6b7280",
    fontWeight: "500",
  },
  noticePrimaryBtn: {
    marginTop: 22,
    height: 56,
    borderRadius: 18,
    backgroundColor: "#dc2626",
    alignItems: "center",
    justifyContent: "center",
  },
  noticePrimaryBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },
  noticeSecondaryBtn: {
    marginTop: 12,
    height: 56,
    borderRadius: 18,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
  },
  noticeSecondaryBtnText: {
    color: "#20263a",
    fontSize: 15,
    fontWeight: "800",
  },
});