import { View } from "react-native";
import React from "react";
import { Tabs } from "expo-router";
import {
  FileClock,
  HandCoins,
  Home,
  SquarePen,
  User,
} from "lucide-react-native";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: "#065F46",
        tabBarInactiveTintColor: "#475569",
        tabBarStyle: {
          backgroundColor: "#ECFDF5",
          paddingTop: 10,
          paddingBottom: 10,
          borderColor: "#A7F3D0",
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
                focused ? "rounded-full bg-emerald-200 px-4 py-1" : "px-4 py-1"
              }
            >
              <Home size={size} color={color} />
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
                focused ? "rounded-full bg-emerald-200 px-4 py-1" : "px-4 py-1"
              }
            >
              <HandCoins size={size} color={color} />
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
                focused ? "rounded-full bg-emerald-200 px-4 py-1" : "px-4 py-1"
              }
            >
              <FileClock size={size} color={color} />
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
                focused ? "rounded-full bg-emerald-200 px-4 py-1" : "px-4 py-1"
              }
            >
              <User size={size} color={color} />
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
                focused ? "rounded-full bg-emerald-200 px-4 py-1" : "px-4 py-1"
              }
            >
              <SquarePen size={size} color={color} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
