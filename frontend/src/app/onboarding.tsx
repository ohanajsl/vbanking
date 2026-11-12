import { Button } from "@/components/ui/button";
import { MoveRight } from "lucide-react-native";
import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { router } from "expo-router";
import { Image } from "expo-image";
import { setOnboardingSeen } from "@/lib/onboarding";

export default function Onboarding() {
  const [index, setIndex] = useState(0);
  const steps = [
    {
      image: require("../../assets/images/savings.png"),
      title: "Savings",
      body: "Automatically see your savings and how much you've saved so far",
    },
    {
      image: require("../../assets/images/loan.png"),
      title: "Loans",
      body: "Easily make loan requests in advance, see how much interest you loan will incur",
    },
    {
      image: require("../../assets/images/repayments.png"),
      title: "Repayments",
      body: "See how much your required to pay to your outstanding loan, see your payment history, all automatically calculated.",
    },
    {
      image: require("../../assets/images/create-account.png"),
      title: "Start Now!",
      body: "Create an account and start your experience!",
    },
  ];

  const step = steps[index];
  const isFirst = index === 0;
  const isLast = index === steps.length - 1;

  async function finish() {
    router.replace("/sign-up");
    await setOnboardingSeen();
  }
  const next = () => (isLast ? finish() : setIndex((prev) => prev + 1));
  const back = () => setIndex((prev) => prev - 1);

  return (
    <SafeAreaView className="flex-1 bg-emerald-100">
      <View className="flex-row h-12 items-center justify-end pr-5">
        {!isLast && (
          <Pressable onPress={finish} hitSlop={12}>
            <Text className="text-xl text-emerald-900 pr-5">Skip</Text>
          </Pressable>
        )}
      </View>
      <View className="flex-1 items-center justify-center gap-4">
        <View>
          <Image source={step.image} style={{ width: 200, height: 200 }} />
        </View>
        <View className="h-20 w-72 justify-center items-center bg-emerald-200 border-2 border-emerald-300 rounded-3xl px-10">
          <Text className="text-4xl text-center" numberOfLines={2}>
            {step.title}
          </Text>
        </View>
        <View className="h-36 w-full">
          <Text className="px-5 text-xl text-center">{step.body}</Text>
        </View>
        <View className="flex-row justify-center gap-2 pb-6">
          {steps.map((_, i) => (
            <View
              key={i}
              className={
                i === index
                  ? "h-2 w-6 rounded-full bg-emerald-500"
                  : "h-2 w-2 rounded-full bg-emerald-300"
              }
            />
          ))}
        </View>
        <View className="mt-10 w-full flex-row justify-center items-center gap-3">
          {!isFirst && (
            <Pressable onPress={back} hitSlop={12} className="px-10">
              <Text className="text-emerald-900 text-center">Back</Text>
            </Pressable>
          )}
          <Button
            className="flex-row justify-center items-center w-56"
            onPress={next}
          >
            <Text className="text-base">
              {isLast ? "Create an account" : "Next"}
            </Text>
            <MoveRight size={20} />
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}
