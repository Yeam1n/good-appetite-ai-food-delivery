import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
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
import { verifyEmail } from "../lib/services/authService";
import { getOwnerRestaurantAnyStatus } from "../lib/services/ownerStatusService";
import { saveAuthSession } from "../lib/storage";

type ModeType = "login" | "signup" | "forgot";
type RoleType = "customer" | "owner";
type ProviderType = "phone" | "email" | "apple" | "google" | "facebook";

export default function VerifyCodeScreen() {
  const params = useLocalSearchParams<{
    mode?: ModeType;
    role?: RoleType;
    provider?: ProviderType;
    target?: string;
    email?: string;
  }>();

  const { reloadProfileForCurrentUser } = useProfile();

  const scrollRef = useRef<ScrollView>(null);

  const mode: ModeType =
    params.mode === "signup" || params.mode === "forgot"
      ? params.mode
      : "login";

  const role: RoleType = params.role === "owner" ? "owner" : "customer";

  const provider: ProviderType =
    params.provider === "phone" ||
    params.provider === "email" ||
    params.provider === "apple" ||
    params.provider === "google" ||
    params.provider === "facebook"
      ? params.provider
      : "phone";

  const target = params.target || "";
  const email = params.email || params.target || "";

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [seconds, setSeconds] = useState(38);
  const [loading, setLoading] = useState(false);

  const inputRefs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const maskedTarget = useMemo(() => {
    if (provider === "phone") return target;

    if (target.includes("@")) {
      const [name, domain] = target.split("@");
      const safeName =
        name.length <= 2 ? `${name[0] || ""}*` : `${name.slice(0, 2)}***`;
      return `${safeName}@${domain}`;
    }

    return target;
  }, [provider, target]);

  const otpValue = otp.join("");
  const isComplete = otpValue.length === 6 && !otp.includes("");

  const handleChange = (value: string, index: number) => {
    const clean = value.replace(/[^0-9]/g, "").slice(-1);
    const next = [...otp];
    next[index] = clean;
    setOtp(next);

    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
      setTimeout(() => {
        scrollRef.current?.scrollTo({ y: 180, animated: true });
      }, 100);
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = () => {
    if (seconds > 0) return;
    setSeconds(38);
    setOtp(["", "", "", "", "", ""]);
    inputRefs.current[0]?.focus();
  };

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

  const handleVerify = async () => {
    if (!isComplete) return;

    if (mode === "forgot") {
      router.replace({
        pathname: "/reset-password",
        params: { email, code: otpValue },
      });
      return;
    }

    try {
      setLoading(true);

      const res = await verifyEmail(email, otpValue);

      const token = res?.jwt || res?.token || res?.accessToken;
      const returnedRole = res?.role;

      if (!token) {
        Alert.alert(
          "Verification failed",
          "Login token not found after verification"
        );
        return;
      }

      await saveAuthSession(token, returnedRole || "");
      await redirectAfterSuccessfulAuth(returnedRole);
    } catch (error: any) {
      console.log("VERIFY ERROR:", error);
      Alert.alert("Verification failed", error?.message || "Invalid code");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpFocus = () => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ y: 180, animated: true });
    }, 150);
  };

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
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </Pressable>

          <Text style={styles.title}>Enter OTP</Text>
          <Text style={styles.subTitle}>
            A verification code has been sent to {"\n"}
            <Text style={styles.targetText}>{maskedTarget}</Text>
          </Text>

          <View style={styles.otpRow}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => {
                  inputRefs.current[index] = ref;
                }}
                value={digit}
                onChangeText={(value) => handleChange(value, index)}
                onKeyPress={({ nativeEvent }) =>
                  handleKeyPress(nativeEvent.key, index)
                }
                keyboardType="number-pad"
                maxLength={1}
                style={[styles.otpInput, index === 0 && styles.otpInputActive]}
                textAlign="center"
                onFocus={handleOtpFocus}
              />
            ))}
          </View>

          <View style={styles.resendWrap}>
            <Text style={styles.resendLabel}>Didn't get any code? </Text>
            <Pressable onPress={handleResend}>
              <Text
                style={[
                  styles.resendText,
                  seconds <= 0 && styles.resendTextActive,
                ]}
              >
                {seconds > 0 ? `Resend (${seconds}s)` : "Resend"}
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={[styles.verifyBtn, isComplete && styles.verifyBtnActive]}
            onPress={handleVerify}
            disabled={!isComplete || loading}
          >
            <Text
              style={[
                styles.verifyBtnText,
                isComplete && styles.verifyBtnTextActive,
              ]}
            >
              {loading ? "Verifying..." : "Verify"}
            </Text>
          </Pressable>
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
    padding: 24,
    paddingTop: 26,
    paddingBottom: 120,
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#20263a",
    marginTop: 60,
  },
  subTitle: {
    marginTop: 12,
    fontSize: 15,
    lineHeight: 28,
    color: "#4b5563",
    fontWeight: "500",
  },
  targetText: {
    color: "#20263a",
    fontWeight: "500",
  },
  otpRow: {
    marginTop: 52,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  otpInput: {
    width: 50,
    height: 74,
    borderRadius: 16,
    backgroundColor: "#f1f1f1",
    fontSize: 28,
    color: "#111827",
    fontWeight: "700",
    borderWidth: 1.5,
    borderColor: "#f1f1f1",
  },
  otpInputActive: {
    backgroundColor: "#f8f8f8",
    borderColor: "#a6d1a6",
  },
  resendWrap: {
    marginTop: 18,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  resendLabel: {
    fontSize: 14,
    color: "#20263a",
    fontWeight: "700",
  },
  resendText: {
    fontSize: 14,
    color: "#f0b6b6",
    fontWeight: "700",
  },
  resendTextActive: {
    color: "#dc2626",
  },
  verifyBtn: {
    marginTop: 18,
    height: 64,
    borderRadius: 16,
    backgroundColor: "#d9d9d9",
    alignItems: "center",
    justifyContent: "center",
  },
  verifyBtnActive: {
    backgroundColor: "#dc2626",
  },
  verifyBtnText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#7a7a7a",
  },
  verifyBtnTextActive: {
    color: "#fff",
  },
});