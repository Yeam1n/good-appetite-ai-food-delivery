import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { getOwnerMessages } from "../../../lib/services/messageService";
import { getOwnerNotifications } from "../../../lib/services/notificationService";

type TabType = "notifications" | "messages";

type NotificationItem = {
  id: string;
  type: "order" | "review" | "cancel";
  customerName: string;
  title: string;
  subtitle: string;
  time: string;
  orderId?: string;
  quantity?: number;
};

type MessageItem = {
  id: string;
  customerName: string;
  messageType: "cutlery" | "spicy" | "sauce" | "note";
  message: string;
  time: string;
  orderId: string;
};

function formatTime(value: any) {
  if (!value) return "Just now";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Just now";

  return date.toLocaleString([], {
    day: "2-digit",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function detectMessageType(message: string): MessageItem["messageType"] {
  const text = String(message || "").toLowerCase();

  if (text.includes("cutlery") || text.includes("spoon") || text.includes("fork")) {
    return "cutlery";
  }

  if (text.includes("spicy") || text.includes("less spicy") || text.includes("mild")) {
    return "spicy";
  }

  if (text.includes("sauce") || text.includes("ketchup") || text.includes("dip")) {
    return "sauce";
  }

  return "note";
}

function detectNotificationType(message: string): NotificationItem["type"] {
  const text = String(message || "").toLowerCase();

  if (text.includes("cancel")) return "cancel";
  if (text.includes("review") || text.includes("star")) return "review";
  return "order";
}

function getNotificationIcon(type: NotificationItem["type"]) {
  if (type === "order") {
    return <Ionicons name="bag-handle-outline" size={22} color="#ff7a1a" />;
  }

  if (type === "review") {
    return <Ionicons name="star-outline" size={22} color="#ff7a1a" />;
  }

  return <Ionicons name="close-circle-outline" size={22} color="#ff7a1a" />;
}

function getMessageIcon(type: MessageItem["messageType"]) {
  if (type === "cutlery") {
    return (
      <MaterialCommunityIcons
        name="silverware-fork-knife"
        size={22}
        color="#6a5cff"
      />
    );
  }

  if (type === "spicy") {
    return <Ionicons name="flame-outline" size={22} color="#ff7a1a" />;
  }

  if (type === "sauce") {
    return <Ionicons name="water-outline" size={22} color="#35cfe0" />;
  }

  return <Ionicons name="chatbubble-outline" size={22} color="#6a5cff" />;
}

export default function OwnerNotificationsScreen() {
  const [activeTab, setActiveTab] = useState<TabType>("notifications");
  const [notificationData, setNotificationData] = useState<NotificationItem[]>([]);
  const [messageData, setMessageData] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const [notificationsRes, messagesRes] = await Promise.all([
        getOwnerNotifications(),
        getOwnerMessages(),
      ]);

      const normalizedNotifications: NotificationItem[] = Array.isArray(
        notificationsRes
      )
        ? notificationsRes.map((item: any) => {
            const message = item?.message || "You received a new notification";

            return {
              id: String(item?.id),
              type: detectNotificationType(message),
              customerName: item?.customer?.fullName || "Customer",
              title:
                detectNotificationType(message) === "review"
                  ? "left a review"
                  : detectNotificationType(message) === "cancel"
                  ? "requested cancellation"
                  : "updated an order",
              subtitle: message,
              time: formatTime(item?.sentAt),
              orderId: item?.order?.id ? `#${item.order.id}` : undefined,
              quantity: 1,
            };
          })
        : [];

      const normalizedMessages: MessageItem[] = Array.isArray(messagesRes)
        ? messagesRes.map((item: any) => ({
            id: String(item?.id),
            customerName: item?.customerName || "Customer",
            messageType: detectMessageType(item?.message || ""),
            message: item?.message || "",
            time: formatTime(item?.time),
            orderId: item?.orderId ? `#${item.orderId}` : "#00000",
          }))
        : [];

      setNotificationData(normalizedNotifications);
      setMessageData(normalizedMessages);
    } catch (error) {
      console.log("OWNER NOTIFICATIONS LOAD ERROR:", error);
      setNotificationData([]);
      setMessageData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const messageCount = useMemo(() => messageData.length, [messageData]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.topRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color="#20263a" />
          </Pressable>

          <Text style={styles.headerTitle}>Notifications</Text>

          <Pressable onPress={loadData}>
            <Text style={styles.refreshText}>Refresh</Text>
          </Pressable>
        </View>

        <View style={styles.tabRow}>
          <Pressable
            style={styles.tabBtn}
            onPress={() => setActiveTab("notifications")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "notifications" && styles.tabTextActive,
              ]}
            >
              Notifications
            </Text>
            {activeTab === "notifications" ? (
              <View style={styles.activeLine} />
            ) : null}
          </Pressable>

          <Pressable
            style={styles.tabBtn}
            onPress={() => setActiveTab("messages")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "messages" && styles.tabTextActive,
              ]}
            >
              Messages ({messageCount})
            </Text>
            {activeTab === "messages" ? <View style={styles.activeLine} /> : null}
          </Pressable>
        </View>

        {activeTab === "notifications" ? (
          <FlatList
            data={notificationData}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <View style={styles.rowCard}>
                <View style={styles.leftAvatar}>
                  {getNotificationIcon(item.type)}
                </View>

                <View style={styles.centerInfo}>
                  <Text style={styles.mainText}>
                    <Text style={styles.boldText}>{item.customerName} </Text>
                    {item.title}
                  </Text>

                  <Text style={styles.subText}>{item.subtitle}</Text>
                  <Text style={styles.timeText}>{item.time}</Text>
                </View>

                <View style={styles.rightThumb}>
                  {item.type === "order" ? (
                    <View style={styles.rightBadge}>
                      <Text style={styles.rightBadgeText}>
                        {item.quantity ?? 1}x
                      </Text>
                    </View>
                  ) : item.type === "review" ? (
                    <Ionicons name="star" size={24} color="#ff7a1a" />
                  ) : (
                    <Ionicons name="close-outline" size={26} color="#ef4444" />
                  )}
                </View>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                {loading ? "Loading..." : "No notifications found"}
              </Text>
            }
          />
        ) : (
          <FlatList
            data={messageData}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <Pressable
                style={styles.rowCard}
                onPress={() =>
                  router.push({
                    pathname: "/owner/order-chat",
                    params: {
                      orderId: item.orderId.replace("#", ""),
                      customerName: item.customerName,
                    },
                  } as any)
                }
              >
                <View style={styles.leftAvatar}>
                  {getMessageIcon(item.messageType)}
                </View>

                <View style={styles.centerInfo}>
                  <Text style={styles.mainText}>
                    <Text style={styles.boldText}>{item.customerName} </Text>
                    sent a message
                  </Text>

                  <Text style={styles.subText}>{item.message}</Text>
                  <Text style={styles.orderText}>Order {item.orderId}</Text>
                  <Text style={styles.timeText}>{item.time}</Text>
                </View>

                <View style={styles.rightThumb}>
                  <Ionicons
                    name="chatbubble-ellipses-outline"
                    size={24}
                    color="#6a5cff"
                  />
                </View>
              </Pressable>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                {loading ? "Loading..." : "No messages found"}
              </Text>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    paddingTop: 14,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    marginBottom: 20,
    justifyContent: "space-between",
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
  refreshText: {
    color: "#ff7a1a",
    fontSize: 15,
    fontWeight: "800",
  },
  tabRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    marginBottom: 8,
  },
  tabBtn: {
    flex: 1,
    alignItems: "center",
    paddingBottom: 12,
  },
  tabText: {
    fontSize: 16,
    color: "#b0b4bd",
    fontWeight: "500",
  },
  tabTextActive: {
    color: "#ff7a1a",
    fontWeight: "700",
  },
  activeLine: {
    marginTop: 12,
    width: 120,
    height: 3,
    borderRadius: 3,
    backgroundColor: "#ff7a1a",
  },
  listContent: {
    paddingHorizontal: 18,
    paddingBottom: 120,
  },
  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eceff3",
  },
  leftAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#a8b6c8",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  centerInfo: {
    flex: 1,
    paddingRight: 12,
  },
  mainText: {
    fontSize: 16,
    color: "#6b7280",
    lineHeight: 22,
    fontWeight: "500",
  },
  boldText: {
    color: "#20263a",
    fontWeight: "700",
  },
  subText: {
    marginTop: 4,
    color: "#9ca3af",
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
  },
  orderText: {
    marginTop: 3,
    color: "#6a5cff",
    fontSize: 13,
    fontWeight: "700",
  },
  timeText: {
    marginTop: 6,
    color: "#b0b4bd",
    fontSize: 12,
    fontWeight: "500",
  },
  rightThumb: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: "#a8b6c8",
    alignItems: "center",
    justifyContent: "center",
  },
  rightBadge: {
    backgroundColor: "#fff",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  rightBadgeText: {
    color: "#ff7a1a",
    fontSize: 12,
    fontWeight: "800",
  },
  emptyText: {
    marginTop: 30,
    textAlign: "center",
    color: "#8b90a1",
    fontSize: 14,
    fontWeight: "600",
  },
});