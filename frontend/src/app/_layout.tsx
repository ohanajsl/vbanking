import "@/global.css";
import { NAV_THEME, THEME } from "@/lib/theme";
import { AppThemeProvider } from "@/components/theme-provider";
import { PortalHost } from "@rn-primitives/portal";
import { router, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, DeviceEventEmitter, Pressable, Text, View } from "react-native";
import { authClient } from "@/lib/auth-client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Clock, ShieldAlert, ShieldCheck } from "lucide-react-native";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  dismissRateLimitNotice,
  getRateLimitNotice,
  subscribeToRateLimit,
} from "@/lib/rate-limit";

function formatWaitTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default function RootLayout() {
  const theme = NAV_THEME.light;
  const { data: session, isPending } = authClient.useSession();
  const [accessIssue, setAccessIssue] = useState<{
    status: number;
    message: string;
  } | null>(null);
  const rateLimit = useSyncExternalStore(
    subscribeToRateLimit,
    getRateLimitNotice,
    getRateLimitNotice,
  );
  const [clock, setClock] = useState(0);
  const bannedUser = session?.user as (NonNullable<typeof session>["user"] & {
    banned?: boolean;
    banReason?: string | null;
    banExpires?: Date | string | null;
  }) | undefined;
  const banned = bannedUser?.banned === true || accessIssue?.status === 403;

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      "vbanking:auth-access-blocked",
      (issue: { status: number; message: string }) => setAccessIssue(issue),
    );
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!rateLimit) {
      return;
    }
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [rateLimit]);

  const waitSeconds = rateLimit
    ? clock
      ? Math.max(0, Math.ceil((rateLimit.retryAt - clock) / 1000))
      : rateLimit.retryAfterSeconds
    : 0;

  async function signOut() {
    try {
      await authClient.signOut();
    } catch (error) {
      console.error("Could not sign out after access was blocked", error);
    } finally {
      setAccessIssue(null);
      router.replace("/sign-in");
    }
  }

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
        ) : accessIssue || banned ? (
            <View className="flex-1 justify-center items-center bg-background px-6">
              <View className="w-full max-w-md border border-border bg-card rounded-2xl p-6 items-center">
                <View className="bg-destructive rounded-full p-4 mb-5">
                  {banned ? (
                    <ShieldAlert size={32} color={`hsl(${THEME.light.destructiveForeground})`} />
                  ) : (
                    <ShieldCheck size={32} color={`hsl(${THEME.light.destructiveForeground})`} />
                  )}
                </View>
                <Text className="text-foreground text-2xl font-bold text-center">
                  {banned ? "Account access restricted" : "Sign in required"}
                </Text>
                <Text className="text-muted-foreground text-center mt-3">
                  {banned
                    ? bannedUser?.banReason || accessIssue?.message || "You can no longer access this account."
                    : accessIssue?.message || "Your session has expired. Sign in to continue."}
                </Text>
                {bannedUser?.banExpires ? (
                  <Text className="text-muted-foreground text-sm text-center mt-2">
                    {`Suspension ends ${new Date(bannedUser.banExpires).toLocaleString()}`}
                  </Text>
                ) : null}
                <Pressable
                  onPress={signOut}
                  className="mt-6 w-full h-11 rounded-md bg-primary items-center justify-center"
                >
                  <Text className="text-primary-foreground font-medium">Continue to sign in</Text>
                </Pressable>
              </View>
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
                <Stack.Screen
                  name="how-it-works"
                  options={{ title: "How vbanking works" }}
                />
              </Stack.Protected>
            </Stack>
        )}
        <PortalHost />
        <AlertDialog
          open={rateLimit !== null}
          onOpenChange={(open) => {
            if (!open) {
              dismissRateLimitNotice();
            }
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader className="items-center">
              <View className="mb-1 rounded-full bg-destructive/10 p-3">
                <Clock size={26} color={`hsl(${THEME.light.destructive})`} />
              </View>
              <AlertDialogTitle>Request limit reached</AlertDialogTitle>
              <AlertDialogDescription>
                {rateLimit?.message}
              </AlertDialogDescription>
              <Text className="text-center text-sm font-medium text-foreground">
                {waitSeconds > 0
                  ? `Please try again in ${formatWaitTime(waitSeconds)}.`
                  : "You can try again now."}
              </Text>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogAction>
                <Text>{waitSeconds > 0 ? "Dismiss" : "Got it"}</Text>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </AppThemeProvider>
    </ThemeProvider>
  );
}
