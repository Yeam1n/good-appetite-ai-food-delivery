import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  getOrderMessages,
  sendOrderMessage,
} from "../../lib/services/messageService";

type ChatMessage = {
  id: string;
  text: string;
  time: string;
  sender: "me" | "courier";
};

function formatChatTime(value: any) {
  if (!value) {
    return new Date()
      .toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      })
      .toLowerCase();
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return new Date()
      .toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      })
      .toLowerCase();
  }

  return date
    .toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    })
    .toLowerCase();
}

export default function OwnerOrderChatScreen() {
  const { orderId, customerName } = useLocalSearchParams<{
    orderId?: string;
    customerName?: string;
  }>();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);

  const loadMessages = async () => {
    if (!orderId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await getOrderMessages(orderId);

      const normalized: ChatMessage[] = Array.isArray(data)
        ? data.map((item: any) => ({
            id: String(item?.id),
            text: item?.text || "",
            time: formatChatTime(item?.time),
            sender: item?.sender === "courier" ? "me" : "courier",
          }))
        : [];

      setMessages(normalized);
    } catch (error) {
      console.log("OWNER GET ORDER MESSAGES ERROR:", error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();

    const timer = setInterval(() => {
      loadMessages();
    }, 2500);

    return () => clearInterval(timer);
  }, [orderId]);

  const handleSend = async () => {
    const text = input.trim();

    if (!text) return;

    if (!orderId) {
      Alert.alert("Missing order", "No order id found for this chat.");
      return;
    }

    try {
      const saved = await sendOrderMessage(orderId, text);

      const newMessage: ChatMessage = {
        id: String(saved?.id || Date.now()),
        text: saved?.text || text,
        time: formatChatTime(saved?.time),
        sender: "me",
      };

      setMessages((prev) => [...prev, newMessage]);
      setInput("");
    } catch (error: any) {
      console.log("OWNER SEND MESSAGE ERROR:", error);
      Alert.alert("Failed", error?.message || "Message send failed");
    }
  };

  const renderItem = ({ item }: { item: ChatMessage }) => {
    const isMe = item.sender === "me";

    return (
      <View style={styles.messageBlock}>
        <Text style={styles.timeText}>{item.time}</Text>

        <View style={[styles.row, isMe && styles.rowRight]}>
          {!isMe ? <View style={styles.leftAvatar} /> : null}

          <View
            style={[
              styles.bubble,
              isMe ? styles.myBubble : styles.customerBubble,
            ]}
          >
            <Text
              style={[
                styles.bubbleText,
                isMe ? styles.myBubbleText : styles.customerBubbleText,
              ]}
            >
              {item.text}
            </Text>
          </View>

          {isMe ? (
            <>
              <Ionicons
                name="checkmark-done-outline"
                size={16}
                color="#d1d5db"
                style={styles.checkIcon}
              />
              <View style={styles.rightAvatar} />
            </>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.topRow}>
          <Pressable style={styles.closeBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color="#20263a" />
          </Pressable>

          <Text style={styles.headerTitle}>
            {customerName || "Customer Chat"}
          </Text>

          <Pressable style={styles.refreshBtn} onPress={loadMessages}>
            <Ionicons name="refresh" size={20} color="#ff7a1a" />
          </Pressable>
        </View>

        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {loading ? "Loading messages..." : "No messages yet"}
            </Text>
          }
        />

        <View style={styles.inputWrap}>
          <Ionicons name="chatbubble-outline" size={22} color="#a3a3a3" />
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Reply to customer"
            placeholderTextColor="#a3a3a3"
            style={styles.input}
          />
          <Pressable style={styles.sendBtn} onPress={handleSend}>
            <Ionicons name="paper-plane-outline" size={20} color="#ff7a1a" />
          </Pressable>
        </View>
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
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 20,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#eef2f6",
    alignItems: "center",
    justifyContent: "center",
  },
  refreshBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#fff6ef",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: "auto",
  },
  headerTitle: {
    marginLeft: 16,
    fontSize: 22,
    fontWeight: "600",
    color: "#20263a",
  },
  listContent: {
    paddingBottom: 20,
    flexGrow: 1,
  },
  emptyText: {
    marginTop: 24,
    textAlign: "center",
    color: "#9ca3af",
    fontSize: 14,
    fontWeight: "600",
  },
  messageBlock: {
    marginBottom: 12,
  },
  timeText: {
    fontSize: 13,
    color: "#b1b5c3",
    textAlign: "center",
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  rowRight: {
    justifyContent: "flex-end",
  },
  leftAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#a9b6c6",
    marginRight: 10,
  },
  rightAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f4c2aa",
    marginLeft: 10,
  },
  bubble: {
    maxWidth: "68%",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  myBubble: {
    backgroundColor: "#ff7a1a",
  },
  customerBubble: {
    backgroundColor: "#eef2f6",
  },
  bubbleText: {
    fontSize: 16,
    lineHeight: 24,
  },
  myBubbleText: {
    color: "#fff",
    fontWeight: "500",
  },
  customerBubbleText: {
    color: "#3f4657",
    fontWeight: "500",
  },
  checkIcon: {
    marginLeft: 8,
    marginRight: 8,
  },
  inputWrap: {
    height: 60,
    borderRadius: 18,
    backgroundColor: "#eef2f6",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: "#20263a",
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff6ef",
    alignItems: "center",
    justifyContent: "center",
  },
});