import { Stack } from "expo-router";

import { AddressProvider } from "../context/AddressContext";
import { CartProvider } from "../context/CartContext";
import { ProfileProvider } from "../context/ProfileContext";

import { NotificationProvider } from "../store/NotificationContext";
import { OrderProvider } from "../store/OrderContext";
import { PaymentMethodProvider } from "../store/PaymentMethodContext";
import { RestaurantProvider } from "../store/RestaurantContext";
import { RestaurantOwnerProvider } from "../store/RestaurantOwnerContext";
import { WithdrawProvider } from "../store/WithdrawContext";

export default function RootLayout() {
  return (
    <ProfileProvider>
      <AddressProvider>
        <RestaurantOwnerProvider>
          <RestaurantProvider>
            <NotificationProvider>
              <PaymentMethodProvider>
                <OrderProvider>
                  <WithdrawProvider>
                    <CartProvider>
                      <Stack screenOptions={{ headerShown: false }}>
                        <Stack.Screen name="index" />
                        <Stack.Screen name="login" />
                        <Stack.Screen name="signup" />
                        <Stack.Screen name="forgot" />
                        <Stack.Screen name="(tabs)" />
                        <Stack.Screen name="owner" />
                        <Stack.Screen name="restaurant/[id]" />
                        <Stack.Screen name="food-details" />
                        <Stack.Screen name="payment" />
                        <Stack.Screen name="order-accepted" />
                        <Stack.Screen name="order-status" />
                        <Stack.Screen name="track-order" />
                        <Stack.Screen name="auth-details" />
                        <Stack.Screen name="verify-code" />
                        <Stack.Screen name="reset-password" />
                        <Stack.Screen name="profile/payment-methods" />
                        <Stack.Screen name="super-admin-login" />
                        <Stack.Screen name="super-admin" />
                      </Stack>
                    </CartProvider>
                  </WithdrawProvider>
                </OrderProvider>
              </PaymentMethodProvider>
            </NotificationProvider>
          </RestaurantProvider>
        </RestaurantOwnerProvider>
      </AddressProvider>
    </ProfileProvider>
  );
}