import { View } from "react-native";
import React from "react";
import { Tabs } from "expo-router";
import { THEME } from "@/lib/theme";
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

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: hsl(colors.foreground),
        tabBarInactiveTintColor: hsl(colors.mutedForeground),
        tabBarStyle: {
          backgroundColor: hsl(colors.background),
          paddingTop: 10,
          paddingBottom: 10,
          borderColor: hsl(colors.border),
          height: 64,
          position: "absolute",
          right: 20,
          left: 20,
          bottom: 45,
          borderRadius: 50,
          elevation: 0,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: 400,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              className={
                focused ? "rounded-full bg-primary px-4 py-1" : "px-4 py-1"
              }
            >
              <Home
                size={size}
                color={focused ? hsl(colors.primaryForeground) : color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="loan"
        options={{
          title: "Loans",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              className={
                focused ? "rounded-full bg-primary px-4 py-1" : "px-4 py-1"
              }
            >
              <HandCoins
                size={size}
                color={focused ? hsl(colors.primaryForeground) : color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="repayments"
        options={{
          title: "Repayments",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              className={
                focused ? "rounded-full bg-primary px-4 py-1" : "px-4 py-1"
              }
            >
              <FileClock
                size={size}
                color={focused ? hsl(colors.primaryForeground) : color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              className={
                focused ? "rounded-full bg-primary px-4 py-1" : "px-4 py-1"
              }
            >
              <User
                size={size}
                color={focused ? hsl(colors.primaryForeground) : color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="complaints"
        options={{
          title: "Complaints",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              className={
                focused ? "rounded-full bg-primary px-4 py-1" : "px-4 py-1"
              }
            >
              <SquarePen
                size={size}
                color={focused ? hsl(colors.primaryForeground) : color}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
