import {
  View,
  Text,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { authClient } from "@/lib/auth-client";
import ReusableChart from "@/components/reusableChart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function loan() {
  const { data: session } = authClient.useSession();
  const [toggle, setToggle] = useState(false);

  const barData = [
    { value: 250, label: "M" },
    { value: 500, label: "T" },
    { value: 745, label: "W" },
    { value: 320, label: "T" },
    { value: 600, label: "F" },
    { value: 256, label: "S" },
    { value: 300, label: "S" },
  ];
  const title = "Individual Savings";
  const loan = "Loan amount";

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "height" : "padding"}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 84 }}
        >
          <View className="flex-1">
            <View className="p-5 bg-background justify-center pt-10rounded-md">
              <View>
                <Text className="text-2xl text-left">Savings</Text>
              </View>
              <View className="py-6 gap-4 border border-border bg-secondary rounded-2xl">
                <View>
                  <ReusableChart data={barData} title={title} />
                </View>
                <View className="flex-row justify-between gap-3 px-5">
                  <Text className="flex-1">Your Total Savings: </Text>
                  <View>
                    <Text className="flex-1">K1000</Text>
                  </View>
                </View>
                <View className="flex-col justify-center items-center gap-3">
                  <Text>Expected Payout</Text>
                  <View className="w-64 py-3 bg-card justify-center items-center rounded-3xl">
                    <Text>k1000</Text>
                  </View>
                </View>
              </View>
            </View>
            <View className="p-5 bg-background justify-center pt-10">
              <View>
                <Text className="text-2xl text-left">Loans</Text>
              </View>
              <View className="py-6 gap-4 border border-border bg-secondary rounded-2xl">
                <ReusableChart data={barData} title={loan} />
                <View className="flex-row justify-between gap-3 px-5">
                  <Text className="flex-1">Loan Rate: </Text>
                  <View>
                    <Text className="flex-1">K1000</Text>
                  </View>
                </View>
                <View className="flex-col justify-center items-center gap-3">
                  <Text className="flex-1">Your Current Loan: </Text>
                  <View className="bg-card justify-center items-center w-64 py-4 rounded-3xl">
                    <Text>K1000</Text>
                  </View>
                </View>
              </View>
            </View>
            <View className="p-5 bg-background justify-center pt-10">
              <View>
                <Text className="text-2xl px-5 text-left">Loan Request</Text>
              </View>
              <View className="py-6 gap-4 border border-border bg-secondary rounded-2xl">
                <View className="px-2 flex-row justify-between gap-3">
                  <Text className="flex-1">Loan Request: </Text>
                  <View>
                    <Text className="flex-1">None</Text>
                  </View>
                </View>
                <View className="px-2 flex-row justify-between gap-3">
                  <Text className="flex-1">Loan Request Status</Text>
                  <View>
                    <Text className="flex-1">No Active Request</Text>
                  </View>
                </View>
                <View className="px-2 flex-col gap-3">
                  <Button onPress={() => setToggle((prev) => !prev)}>
                    <Text className="text-primary-foreground">Request Loan</Text>
                  </Button>
                  {toggle && (
                    <View className="flex-col gap-3">
                      <Input
                        className="placeholder:text-gray placeholder:text-center outline-none"
                        keyboardType="numeric"
                        placeholder="Enter amount to request"
                      />
                      <Button className="bg-primary">
                        <Text className="text-primary-foreground">Submit Request</Text>
                      </Button>
                    </View>
                  )}
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
