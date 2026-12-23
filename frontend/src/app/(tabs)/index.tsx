import { View, Text, KeyboardAvoidingView, ScrollView, ActivityIndicator, Platform } from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { authClient } from "@/lib/auth-client";
import Chart from "@/components/chart";
import { Button } from "@/components/ui/button";
import { router } from "expo-router";
import { loanService } from "@/services/loan.service";

const Home = () => {
  const { data: session } = authClient.useSession();
  const firstName = session?.user.name.trim().split(/\s+/)[0];
  const [loading, setLoading] = useState(true);
  const [totalSavings, setTotalSavings] = useState("0.00");
  const [payout, setPayout] = useState("0.00");

  useEffect(() => {
    let active = true;
    loanService.getDashboardSummary().then(({ data }) => {
      if (!active) return;
      setTotalSavings(data.totalSavings);
      setPayout(data.payout);
    }).catch(() => {
      if (!active) return;
      setTotalSavings("0.00");
      setPayout("0.00");
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const chartData = [
    { value: Number(totalSavings), label: "Savings" },
    { value: Number(payout), label: "Payout" },
  ];

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView className="flex-1">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: Platform.OS === "web" ? 24 : 132,
          }}
        >
          <View className="flex-1 w-full self-center max-w-5xl px-3 py-5 lg:px-8">
            <View className="flex-row justify-start items-center mb-5">
              <Text className="text-2xl text-foreground">
                Welcome{firstName ? `, ${firstName}` : ""}
              </Text>
            </View>
            <View className={Platform.OS === "web" ? "flex-row gap-5" : ""}>
              <View className="w-full py-5 bg-card border border-border items-center rounded-2xl lg:flex-1">
                {loading ? (
                  <ActivityIndicator />
                ) : (
                  <Chart
                    data={chartData}
                    summary="Live"
                    onSeeMore={() => router.navigate("/(tabs)/statistics")}
                  />
                )}
              </View>
              <View className="mt-5 lg:mt-0 lg:w-80 gap-3">
                <View className="border border-border bg-secondary rounded-2xl p-5">
                  <Text className="text-sm text-muted-foreground">Total savings</Text>
                  <Text className="text-3xl font-semibold mt-1">K {totalSavings}</Text>
                </View>
                <View className="border border-border bg-card rounded-2xl p-5">
                  <Text className="text-sm text-muted-foreground">Estimated payout</Text>
                  <Text className="text-3xl font-semibold mt-1">K {payout}</Text>
                </View>
              </View>
            </View>
            <View className="p-5 mt-5 gap-3 bg-card border border-border rounded-2xl">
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
              <Button
                variant="outline"
                onPress={() => router.push("/how-it-works")}
              >
                <Text className="text-foreground">How vbanking works</Text>
              </Button>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Home;
