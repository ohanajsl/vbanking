import "@/global.css";
import { NAV_THEME, THEME } from "@/lib/theme";
import { AppThemeProvider } from "@/components/theme-provider";
import { PortalHost } from "@rn-primitives/portal";
import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, Text, View } from "react-native";
import { authClient } from "@/lib/auth-client";
import { ShieldCheck } from "lucide-react-native";

export default function RootLayout() {
  const theme = NAV_THEME.light;
  const { data: session, isPending } = authClient.useSession();

  return (
    <ThemeProvider value={theme}>
      <AppThemeProvider>
        <StatusBar style="dark" />
        {isPending ? (
          <View className="flex-1 justify-center items-center bg-background px-6">
            <View className="bg-primary rounded-2xl p-4 mb-5">
              <ShieldCheck
                size={36}
                color={`hsl(${THEME.light.primaryForeground})`}
              />
            </View>
            <Text className="text-foreground text-2xl font-bold mb-2">
              Welcome to vbanking
            </Text>
            <Text className="text-muted-foreground text-center mb-6">
              Securing your account and preparing your dashboard...
            </Text>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text className="text-muted-foreground text-sm mt-4">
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
