import { router } from "expo-router";
import { useEffect } from "react";
import { Image, SafeAreaView, StyleSheet, View } from "react-native";
import { getToken, getUserRole } from "../lib/storage";

export default function Index() {
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    let isMounted = true;

    const checkAuthAndRedirect = async () => {
      try {
        const token = await getToken();
        const role = await getUserRole();

        timeout = setTimeout(() => {
          if (!isMounted) return;

          if (!token) {
            router.replace("/login");
            return;
          }

          if (role === "ROLE_RESTAURANT_OWNER") {
            router.replace("/owner/(tabs)/dashboard");
            return;
          }

          router.replace("/(tabs)/home");
        }, 2000);
      } catch (error) {
        if (isMounted) {
          router.replace("/login");
        }
      }
    };

    checkAuthAndRedirect();

    return () => {
      isMounted = false;
      if (timeout) clearTimeout(timeout);
    };
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <Image
          source={require("../assets/images/good_appetite.jpeg")}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#fff",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: 220,
    height: 220,
  },
});