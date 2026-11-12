import "@/global.css";
import { NAV_THEME } from "@/lib/theme";
import { AppThemeProvider } from "@/components/theme-provider";
import { PortalHost } from "@rn-primitives/portal";
import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, useColorScheme, View } from "react-native";
import { authClient } from "@/lib/auth-client";
import { Text } from "react-native";
import { ShieldCheck } from "lucide-react-native";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = NAV_THEME[isDark ? "dark" : "light"];
  const { data: session, isPending } = authClient.useSession();

  return (
    <ThemeProvider value={theme}>
      <AppThemeProvider>
        <StatusBar style={isDark ? "light" : "dark"} />
        {isPending ? (
          <View className="flex-1 justify-center items-center bg-emerald-200 px-6">
            <View className="bg-emerald-600 rounded-2xl p-4 mb-5">
              <ShieldCheck size={36} color="white" />
            </View>
            <Text className="text-emerald-950 text-2xl font-bold mb-2">
              Welcome to vbanking
            </Text>
            <Text className="text-emerald-800 text-center mb-6">
              Securing your account and preparing your dashboard...
            </Text>
            <ActivityIndicator size="large" color="#059669" />
            <Text className="text-emerald-700 text-sm mt-4">
              Please wait a moment
            </Text>
          </View>
        ) : (
          <Stack>
            <Stack.Protected guard={!session}>
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen
                name="onboarding"
                options={{ headerShown: false }}
              />
              <Stack.Screen name="sign-up" options={{ headerShown: false }} />
              <Stack.Screen name="sign-in" options={{ headerShown: false }} />
            </Stack.Protected>
            <Stack.Protected guard={!!session}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            </Stack.Protected>
          </Stack>
        )}
        <PortalHost />
      </AppThemeProvider>
    </ThemeProvider>
  );
}
