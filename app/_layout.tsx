
import { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { PlaceProvider } from "../context/PlaceContext";
import { AuthProvider, useAuth } from "../context/AuthContext";

function Navigation() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;

    const currentScreen = segments[0];
    const isAuthScreen =
      currentScreen === "login" || currentScreen === "register";

    if (!isAuthenticated && !isAuthScreen) {
      router.replace("/login");
    } else if (isAuthenticated && isAuthScreen) {
      router.replace("/");
    }
  }, [isAuthenticated, isLoading, segments]);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#F4F8FC",
        }}
      >
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

return (
  <Stack screenOptions={{ headerShown: false }}>
    <Stack.Screen name="(tabs)" />
    <Stack.Screen name="add" />
    <Stack.Screen name="details" />
    <Stack.Screen name="edit" />
    <Stack.Screen name="login" />
    <Stack.Screen name="register" />
  </Stack>
);

}

export default function RootLayout() {
  return (
    <AuthProvider>
      <PlaceProvider>
        <Navigation />
      </PlaceProvider>
    </AuthProvider>
  );
}
