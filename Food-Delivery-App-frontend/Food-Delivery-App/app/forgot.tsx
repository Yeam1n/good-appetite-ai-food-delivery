import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { sendForgotPasswordCode } from "../lib/services/forgotPasswordService";

export default function ForgotScreen() {
  const scrollRef = useRef<ScrollView>(null);

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendCode = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      Alert.alert("Missing info", "Please enter your email");
      return;
    }

    if (!trimmedEmail.includes("@")) {
      Alert.alert("Invalid email", "Please enter a valid email address");
      return;
    }

    try {
      setLoading(true);

      await sendForgotPasswordCode(trimmedEmail);

      router.push({
        pathname: "/reset-password",
        params: {
          email: trimmedEmail,
        },
      });
    } catch (error: any) {
      console.log("FORGOT PASSWORD ERROR:", error);
      Alert.alert(
        "Failed",
        error?.message || "Could not send verification code"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEmailFocus = () => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ y: 120, animated: true });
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
            <Ionicons name="arrow-back" size={24} color="#20263a" />
          </Pressable>

          <Text style={styles.title}>Forgot Password</Text>
          <Text style={styles.subTitle}>
            Enter your email to receive a verification code
          </Text>

          <Text style={styles.label}>EMAIL</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor="#9ca3af"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            editable={!loading}
            onFocus={handleEmailFocus}
          />

          <Pressable
            style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
            onPress={handleSendCode}
            disabled={loading}
          >
            <Text style={styles.submitBtnText}>
              {loading ? "SENDING..." : "SEND VERIFICATION CODE"}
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
    marginBottom: 22,
  },
  label: {
    marginBottom: 8,
    fontSize: 13,
    fontWeight: "800",
    color: "#20263a",
    letterSpacing: 0.8,
  },
  input: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    fontSize: 15,
    color: "#111827",
    borderWidth: 1,
    borderColor: "#e5e7eb",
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
    opacity: 0.65,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },
});