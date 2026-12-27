import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#1a120b" },
        headerTintColor: "#ffffff",
        headerTitleAlign: "center",
      }}
    >
      <Stack.Screen
        name="index"
        options={{ title: "Home", headerShown: false }}
      />
      <Stack.Screen name="menu" options={{ title: "Our Menu" }} />
      <Stack.Screen name="orders" options={{ title: "Order History" }} />
      <Stack.Screen name="admin" options={{ title: "Admin Panel" }} />
      <Stack.Screen name="contact" options={{ title: "Contact Us" }} />
    </Stack>
  );
}
