import { Button } from "@/components/ui/button";
import { MoveRight } from "lucide-react-native";
import { Text, View, KeyboardAvoidingView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import { getOnboardingSeen } from "@/lib/onboarding";

export default function Index() {
  const [status, setStatus] = useState<"loading" | "seen" | "new">("loading");

  useEffect(() => {
    getOnboardingSeen().then((seen) => setStatus(seen ? "seen" : "new"));
  }, []);

  if (status === "loading") {
    return null;
  }
  if (status === "seen") {
    return <Redirect href={"/sign-up"} />;
  }
  return (
    <SafeAreaView className="flex-1 bg-emerald-100">
      <View className="flex-1 items-center justify-center">
        <View className="flex-row justify-center w-full lg:max-w-md mb-5">
          <Image
            source={require("../../assets/images/payment-information.png")}
            style={{ width: 200, height: 200 }}
          />
        </View>
        <View className=" flex-col items-center gap-3">
          <Text className="text-left text-5xl text-emerald-400">Vbanking</Text>
          <Text className="text-xl">A financial records application</Text>
          <View className="flex-col items-center">
            <Button
              className=" relative flex-row justify-center items-center w-full lg:max-w-md mt-5"
              onPress={() => router.push("/sign-up")}
            >
              <Text className="text-md absolute text-white">Get Started</Text>
              <MoveRight size={20} />
            </Button>
            <Button
              className="relative flex-row justify-center items-center w-full lg:max-w-md mt-5"
              onPress={() => router.push("/onboarding")}
            >
              <Text className="text-md absolute pr-2">How does this work?</Text>
              <MoveRight size={20} />
            </Button>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
