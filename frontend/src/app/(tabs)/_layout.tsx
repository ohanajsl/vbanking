import { Platform, View } from "react-native";
import { Tabs } from "expo-router";
import { THEME } from "@/lib/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  FileClock,
  HandCoins,
  Home,
  SquarePen,
  User,
} from "lucide-react-native";

export default function TabsLayout() {
  const colors = THEME.light;
  const hsl = (value: string) => `hsl(${value})`;
  const insets = useSafeAreaInsets();

  const renderIcon = (
    Icon: typeof Home,
    focused: boolean,
    size: number,
  ) => (
    <View
      className={`h-8 min-w-10 items-center justify-center rounded-xl px-3 ${
        focused ? "bg-secondary" : ""
      }`}
    >
      <Icon
        size={size}
        color={hsl(focused ? colors.foreground : colors.mutedForeground)}
        strokeWidth={focused ? 2.4 : 2}
      />
    </View>
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: hsl(colors.foreground),
        tabBarInactiveTintColor: hsl(colors.mutedForeground),
        tabBarStyle: Platform.OS === "web" ? {
          backgroundColor: hsl(colors.background),
          borderTopColor: hsl(colors.border),
          borderTopWidth: 1,
          height: 68,
          paddingTop: 6,
          paddingBottom: 6,
        } : {
          backgroundColor: hsl(colors.background),
          paddingTop: 7,
          paddingBottom: 7,
          borderColor: hsl(colors.border),
          borderWidth: 1,
          height: 68,
          position: "absolute",
          right: 14,
          left: 14,
          bottom: Math.max(insets.bottom, 10) + 8,
          borderRadius: 24,
          elevation: 0,
          shadowColor: "#000",
          shadowOpacity: 0.08,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 4 },
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "500",
          marginTop: 1,
        },
        tabBarItemStyle: { paddingVertical: 1 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ size, focused }) => renderIcon(Home, focused, size),
        }}
      />
      <Tabs.Screen
        name="loan"
        options={{
          title: "Loans",
          tabBarIcon: ({ size, focused }) => renderIcon(HandCoins, focused, size),
        }}
      />
      <Tabs.Screen
        name="repayments"
        options={{
          title: "Pay",
          tabBarAccessibilityLabel: "Repayments",
          tabBarIcon: ({ size, focused }) => renderIcon(FileClock, focused, size),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ size, focused }) => renderIcon(User, focused, size),
        }}
      />
      <Tabs.Screen
        name="complaints"
        options={{
          title: "Help",
          tabBarAccessibilityLabel: "Complaints",
          tabBarIcon: ({ size, focused }) => renderIcon(SquarePen, focused, size),
        }}
      />
      <Tabs.Screen
        name="statistics"
        options={{
          href: null,
          title: "Group statistics",
        }}
      />
    </Tabs>
  );
}
