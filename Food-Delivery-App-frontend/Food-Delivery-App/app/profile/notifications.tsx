import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNotifications } from "../../store/NotificationContext";

type TabType = "all" | "promo";

export default function NotificationsScreen() {
  const {
    notifications,
    markAllAsRead,
    refreshNotifications,
  } = useNotifications();

  const [selectedTab, setSelectedTab] = useState<TabType>("all");

  useFocusEffect(
    useCallback(() => {
      refreshNotifications();
    }, [refreshNotifications])
  );

  const filteredNotifications = useMemo(() => {
    if (selectedTab === "promo") {
      return notifications.filter((item) => item.type === "promo");
    }
    return notifications;
  }, [notifications, selectedTab]);

  const handleRefresh = async () => {
    await refreshNotifications();
  };

  const handleMarkAllRead = () => {
    markAllAsRead();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </Pressable>

        <Text style={styles.headerTitle}>Notifications</Text>

        <Pressable style={styles.headerActionBtn} onPress={handleMarkAllRead}>
          <Text style={styles.headerActionText}>Read</Text>
        </Pressable>
      </View>

      <View style={styles.divider} />

      <View style={styles.tabRow}>
        <Pressable
          style={[
            styles.tabBtn,
            selectedTab === "all" && styles.tabBtnActiveRed,
          ]}
          onPress={() => setSelectedTab("all")}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === "all" && styles.tabTextActiveWhite,
            ]}
          >
            All
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.tabBtn,
            selectedTab === "promo" && styles.tabBtnActiveBorder,
          ]}
          onPress={() => setSelectedTab("promo")}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === "promo" && styles.tabTextActiveDark,
            ]}
          >
            Promo
          </Text>
        </Pressable>
      </View>

      {filteredNotifications.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.bellCircle}>
            <Ionicons name="notifications-outline" size={62} color="#bfc5d2" />
          </View>

          <Text style={styles.emptyTitle}>No notifications yet</Text>
          <Text style={styles.emptySub}>
            When you get notifications, they’ll show up here.
          </Text>

          <Pressable style={styles.refreshBtn} onPress={handleRefresh}>
            <Text style={styles.refreshBtnText}>Refresh</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {filteredNotifications.map((item) => (
            <View
              key={item.id}
              style={[
                styles.notificationCard,
                !item.isRead && styles.notificationCardUnread,
              ]}
            >
              <View style={styles.iconWrap}>
                <Ionicons
                  name={
                    item.type === "promo"
                      ? "pricetag-outline"
                      : item.type === "review"
                      ? "star-outline"
                      : "bag-handle-outline"
                  }
                  size={24}
                  color="#fff"
                />
              </View>

              <View style={styles.textWrap}>
                <Text style={styles.notificationTitle}>{item.title}</Text>
                <Text style={styles.notificationMessage}>{item.message}</Text>
                <Text style={styles.notificationTime}>{item.createdAt}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f7f7f7",
  },
  header: {
    paddingTop: 12,
    paddingHorizontal: 18,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
  },
  headerActionBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerActionText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#ff7a1a",
  },
  divider: {
    height: 1,
    backgroundColor: "#dfdfdf",
  },
  tabRow: {
    flexDirection: "row",
    gap: 16,
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  tabBtn: {
    minWidth: 78,
    height: 58,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#1f2937",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  tabBtnActiveRed: {
    backgroundColor: "#ff7a1a",
    borderColor: "#ff7a1a",
  },
  tabBtnActiveBorder: {
    backgroundColor: "#fff",
    borderColor: "#1f2937",
  },
  tabText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
  },
  tabTextActiveWhite: {
    color: "#fff",
  },
  tabTextActiveDark: {
    color: "#111827",
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
    marginTop: -40,
  },
  bellCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#ececec",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    marginTop: 28,
    fontSize: 22,
    fontWeight: "800",
    color: "#20263a",
  },
  emptySub: {
    marginTop: 12,
    textAlign: "center",
    fontSize: 16,
    lineHeight: 24,
    color: "#9498a5",
    fontWeight: "500",
    paddingHorizontal: 12,
  },
  refreshBtn: {
    marginTop: 24,
    backgroundColor: "#ff7a1a",
    borderRadius: 14,
    paddingHorizontal: 34,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  refreshBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 30,
  },
  notificationCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    marginBottom: 14,
  },
  notificationCardUnread: {
    borderWidth: 1.5,
    borderColor: "#ffd3d3",
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#ef0000",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  textWrap: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },
  notificationMessage: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 22,
    color: "#6b7280",
    fontWeight: "500",
  },
  notificationTime: {
    marginTop: 8,
    fontSize: 12,
    color: "#9ca3af",
    fontWeight: "600",
  },
});