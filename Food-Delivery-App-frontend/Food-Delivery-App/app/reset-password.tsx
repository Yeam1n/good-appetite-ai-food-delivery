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
import {
  resetForgotPassword,
  verifyForgotPasswordCode,
} from "../lib/services/forgotPasswordService";

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

export default function ResetPasswordScreen() {
  const { email } = useLocalSearchParams<{ email?: string }>();

  const scrollRef = useRef<ScrollView>(null);
  const fieldPositions = useRef<Record<string, number>>({});

  const [code, setCode] = useState("");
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

  const handleResetPassword = async () => {
    const trimmedCode = code.trim();
    const trimmedConfirmPassword = confirmPassword.trim();

    if (!email) {
      Alert.alert("Missing info", "Email not found");
      return;
    }

    if (!trimmedCode) {
      Alert.alert("Missing info", "Please enter verification code");
      return;
    }

    if (!trimmedPassword || !trimmedConfirmPassword) {
      Alert.alert("Missing info", "Please fill both password fields");
      return;
    }

    if (!PASSWORD_REGEX.test(trimmedPassword)) {
      Alert.alert(
        "Weak password",
        "Password must be at least 8 characters and include uppercase, lowercase, number, and special character."
      );
      return;
    }

    if (trimmedPassword !== trimmedConfirmPassword) {
      Alert.alert("Password mismatch", "Confirm password does not match");
      return;
    }

    try {
      setLoading(true);

      await verifyForgotPasswordCode(String(email), trimmedCode);
      await resetForgotPassword(String(email), trimmedCode, trimmedPassword);

      Alert.alert("Success", "Password reset successful", [
        {
          text: "OK",
          onPress: () => router.replace("/login"),
        },
      ]);
    } catch (error: any) {
      console.log("RESET PASSWORD ERROR:", error);
      Alert.alert("Failed", error?.message || "Could not reset password");
    } finally {
      setLoading(false);
    }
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
            <Ionicons name="arrow-back" size={24} color="#20263a" />
          </Pressable>

          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subTitle}>
            Enter the verification code and your new password
          </Text>

          <View style={styles.card}>
            <Text style={styles.label}>VERIFICATION CODE</Text>
            <TextInput
              style={styles.codeInput}
              placeholder="Enter 6 digit code"
              placeholderTextColor="#9ca3af"
              keyboardType="number-pad"
              value={code}
              onChangeText={setCode}
              editable={!loading}
              onLayout={(e) => setFieldPosition("code", e.nativeEvent.layout.y)}
              onFocus={() => scrollToField("code")}
            />

            <Text style={styles.label}>NEW PASSWORD</Text>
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
                editable={!loading}
                onFocus={() => scrollToField("password")}
              />
              <Pressable onPress={() => setSecure(!secure)} disabled={loading}>
                <Ionicons
                  name={secure ? "eye-outline" : "eye-off-outline"}
                  size={22}
                  color="#6b7280"
                />
              </Pressable>
            </View>

            {!allPasswordChecksPassed ? (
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
                editable={!loading}
                onFocus={() => scrollToField("confirmPassword")}
              />
              <Pressable
                onPress={() => setSecureConfirm(!secureConfirm)}
                disabled={loading}
              >
                <Ionicons
                  name={secureConfirm ? "eye-outline" : "eye-off-outline"}
                  size={22}
                  color="#6b7280"
                />
              </Pressable>
            </View>

            <Pressable
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleResetPassword}
              disabled={loading}
            >
              <Text style={styles.submitBtnText}>
                {loading ? "RESETTING..." : "RESET PASSWORD"}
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
  backBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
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
    lineHeight: 22,
  },
  card: {
    marginTop: 24,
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
  codeInput: {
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
  submitBtn: {
    marginTop: 24,
    height: 58,
    borderRadius: 18,
    backgroundColor: "#dc2626",
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtnDisabled: {
    opacity: 0.65,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },
});