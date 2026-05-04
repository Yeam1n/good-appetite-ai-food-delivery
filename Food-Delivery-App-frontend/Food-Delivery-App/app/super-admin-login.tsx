import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { loginUser } from "../lib/services/authService";
import { saveToken } from "../lib/storage";

export default function SuperAdminLoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing info", "Please enter admin email and password");
      return;
    }

    try {
      setLoading(true);

      const res = await loginUser({
        email: email.trim(),
        password: password.trim(),
      });

      const token = res?.jwt || res?.token || res?.accessToken;
      const role = res?.role;

      if (!token) {
        Alert.alert("Login failed", "Token not found in response");
        return;
      }

      if (role !== "ROLE_SUPER_ADMIN") {
        Alert.alert("Access denied", "This account is not a super admin");
        return;
      }

      await saveToken(token);
      router.replace("/super-admin/dashboard");
    } catch (error: any) {
      console.log("SUPER ADMIN LOGIN ERROR:", error);
      Alert.alert(
        "Invalid",
        error?.message || "Super admin credentials not matched"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.topRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color="#20263a" />
          </Pressable>
          <Text style={styles.title}>Super Admin Login</Text>
          <View style={{ width: 44 }} />
        </View>

        <TextInput
          style={styles.input}
          placeholder="Admin Email"
          placeholderTextColor="#9ca3af"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#9ca3af"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Pressable
          style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.loginBtnText}>
            {loading ? "LOGGING IN..." : "LOGIN"}
          </Text>
        </Pressable>

        <Text style={styles.note}>This page is hidden from normal users.</Text>
      </View>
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
    paddingTop: 60,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 36,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "800",
    color: "#20263a",
  },
  input: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#20263a",
    marginBottom: 16,
  },
  loginBtn: {
    marginTop: 8,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  loginBtnDisabled: {
    opacity: 0.7,
  },
  loginBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
  },
  note: {
    marginTop: 16,
    color: "#8b90a1",
    fontSize: 14,
    textAlign: "center",
  },
});