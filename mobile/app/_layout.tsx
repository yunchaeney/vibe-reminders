import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { requestPermissions } from "@/lib/notifications";
import "../global.css";

export default function RootLayout() {
  useEffect(() => {
    requestPermissions();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#F2F2F7" },
          animation: "slide_from_right",
        }}
      />
    </GestureHandlerRootView>
  );
}
