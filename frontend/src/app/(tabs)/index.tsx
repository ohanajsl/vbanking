import { View, Text, KeyboardAvoidingView, ScrollView } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { authClient } from "@/lib/auth-client";
import Chart from "@/components/chart";
import { Button } from "@/components/ui/button";
import { router } from "expo-router";

const Home = () => {
  const { data: session } = authClient.useSession();
  const firstName = session?.user.name.trim().split(/\s+/)[0];
  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView className="flex-1">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View className="flex-1">
            <View className="flex-row justify-start items-center pl-5 pt-5 mb-5">
              <Text className="text-2xl text-foreground">
                Welcome{firstName ? `, ${firstName}` : ""}
              </Text>
            </View>
            <View className="py-5 mx-3 bg-card border border-border justify-center items-center rounded-2xl lg:w-full lg:max-w-md lg:flex">
              <Chart />
            </View>
            <View className="p-5 mx-2 mt-10 gap-3 bg-card border border-border rounded-3xl">
              <View className="flex-row gap-3">
                <Button
                  className="flex-1 bg-primary"
                  onPress={() => router.navigate("/(tabs)/loan")}
                >
                  <Text className="text-primary-foreground">Loans and Savings</Text>
                </Button>
                <Button
                  className="flex-1 bg-primary"
                  onPress={() => router.navigate("/(tabs)/repayments")}
                >
                  <Text className="text-primary-foreground">Repayments</Text>
                </Button>
              </View>
              <View className="flex-row gap-3">
                <Button
                  className="flex-1 bg-primary"
                  onPress={() => router.navigate("/(tabs)/profile")}
                >
                  <Text className="text-primary-foreground">Personal Details</Text>
                </Button>
                <Button
                  className="flex-1 bg-primary"
                  onPress={() => router.navigate("/(tabs)/complaints")}
                >
                  <Text className="text-primary-foreground">Have a Complaint?</Text>
                </Button>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Home;
