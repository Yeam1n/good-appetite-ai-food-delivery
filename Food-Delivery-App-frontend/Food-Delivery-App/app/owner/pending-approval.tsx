import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PendingApprovalScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Waiting for Super Admin Approval</Text>
        <Text style={styles.subTitle}>
          Your restaurant request has been submitted successfully. Please wait
          until the super admin reviews and approves it.
        </Text>

        <Pressable
          style={styles.btn}
          onPress={() => router.replace("/login")}
        >
          <Text style={styles.btnText}>BACK TO LOGIN</Text>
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
  container: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#20263a",
    textAlign: "center",
  },
  subTitle: {
    marginTop: 14,
    fontSize: 16,
    lineHeight: 26,
    color: "#4b5563",
    textAlign: "center",
  },
  btn: {
    marginTop: 24,
    backgroundColor: "#dc2626",
    height: 54,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },
});