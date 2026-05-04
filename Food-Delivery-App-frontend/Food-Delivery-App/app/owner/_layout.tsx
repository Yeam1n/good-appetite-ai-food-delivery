import { Stack } from "expo-router";

export default function OwnerLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="setup-restaurant" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="food-details" />
      <Stack.Screen name="edit-food" />
      <Stack.Screen name="withdraw" />
      <Stack.Screen name="withdraw-history" />
      <Stack.Screen name="reviews" />
    </Stack>
  );
}
