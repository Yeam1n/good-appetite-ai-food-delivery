import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { createReview } from "../lib/services/reviewService";

export default function ReviewScreen() {
  const params = useLocalSearchParams<{
    restaurantId?: string;
    foodId?: string;
  }>();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!params.restaurantId || !params.foodId) {
      Alert.alert("Missing data", "Restaurant or food id not found.");
      return;
    }

    if (rating < 1) {
      Alert.alert("Rating required", "Please select a rating.");
      return;
    }

    if (!comment.trim()) {
      Alert.alert("Comment required", "Please write your review.");
      return;
    }

    try {
      setLoading(true);

      await createReview({
        restaurantId: Number(params.restaurantId),
        foodId: Number(params.foodId),
        rating,
        comment: comment.trim(),
      });

      Alert.alert("Success", "Review submitted successfully.");
      router.back();
    } catch (error: any) {
      console.log("CREATE REVIEW ERROR:", error);
      Alert.alert("Failed", error?.message || "Failed to submit review");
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

          <Text style={styles.title}>Write a Review</Text>

          <View style={{ width: 44 }} />
        </View>

        <Text style={styles.label}>Your Rating</Text>

        <View style={styles.starRow}>
          {[1, 2, 3, 4, 5].map((item) => (
            <Pressable key={item} onPress={() => setRating(item)}>
              <Ionicons
                name={item <= rating ? "star" : "star-outline"}
                size={34}
                color="#ff7a1a"
              />
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Your Comment</Text>

        <TextInput
          placeholder="Write your experience..."
          placeholderTextColor="#9ca3af"
          value={comment}
          onChangeText={setComment}
          style={styles.input}
          multiline
        />

        <Pressable
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitBtnText}>
            {loading ? "SUBMITTING..." : "SUBMIT REVIEW"}
          </Text>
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
    padding: 20,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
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
    fontSize: 22,
    fontWeight: "800",
    color: "#20263a",
  },
  label: {
    fontSize: 16,
    fontWeight: "700",
    color: "#20263a",
    marginBottom: 12,
  },
  starRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 28,
  },
  input: {
    height: 140,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 14,
    paddingTop: 14,
    fontSize: 15,
    color: "#20263a",
    textAlignVertical: "top",
    marginBottom: 24,
  },
  submitBtn: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#ff7a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtnDisabled: {
    opacity: 0.65,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
});