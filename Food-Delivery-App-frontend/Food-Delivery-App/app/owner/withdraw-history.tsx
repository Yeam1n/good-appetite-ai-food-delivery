import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useWithdraw } from "../../store/WithdrawContext";

export default function WithdrawHistoryScreen() {
  const { withdrawalHistory } = useWithdraw();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={22} color="#20263a" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Withdrawal History</Text>

          <View style={{ width: 44 }} />
        </View>

        {withdrawalHistory.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No withdrawal history found</Text>
          </View>
        ) : (
          withdrawalHistory.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={styles.iconWrap}>
                <MaterialCommunityIcons
                  name="cash-fast"
                  size={22}
                  color="#ff7a1a"
                />
              </View>

              <View style={styles.infoWrap}>
                <View style={styles.rowTop}>
                  <Text style={styles.amountText}>
                    ৳{Number(item.amount).toFixed(2)}
                  </Text>
                  <Text
                    style={[
                      styles.statusText,
                      item.status === "Completed"
                        ? styles.completed
                        : item.status === "Rejected"
                        ? styles.rejected
                        : styles.processing,
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>

                <Text style={styles.methodText}>{item.method}</Text>
                <Text style={styles.accountText}>{item.account}</Text>
                <Text style={styles.dateText}>{item.date}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  container: {
    padding: 18,
    paddingBottom: 60,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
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
    marginLeft: 14,
    fontSize: 20,
    fontWeight: "700",
    color: "#20263a",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#fff2ea",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  infoWrap: {
    flex: 1,
  },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  amountText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#20263a",
  },
  statusText: {
    fontSize: 13,
    fontWeight: "700",
  },
  completed: {
    color: "#22c55e",
  },
  processing: {
    color: "#f59e0b",
  },
  rejected: {
    color: "#ef4444",
  },
  methodText: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: "700",
    color: "#4b5563",
  },
  accountText: {
    marginTop: 4,
    fontSize: 14,
    color: "#9ca3af",
    fontWeight: "500",
  },
  dateText: {
    marginTop: 6,
    fontSize: 13,
    color: "#b0b4bd",
    fontWeight: "500",
  },
  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
    marginTop: 20,
  },
  emptyText: {
    color: "#8b90a1",
    fontSize: 15,
    fontWeight: "600",
  },
});