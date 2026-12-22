import { Button } from "@/components/ui/button";
import { MoveRight } from "lucide-react-native";
import {
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import { getOnboardingSeen } from "@/lib/onboarding";
import { THEME } from "@/lib/theme";

export default function Index() {
  const primaryForeground = `hsl(${THEME.light.primaryForeground})`;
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
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center">
        <View className="flex-row justify-center w-full lg:max-w-md mb-5">
          <Image
            source={require("../../assets/images/payment-information.png")}
            style={{ width: 200, height: 200 }}
          />
        </View>
        <View className="w-full max-w-md flex-col items-center gap-3">
          <Text className="text-left text-5xl text-primary">Vbanking</Text>
          <Text className="text-xl">A financial records application</Text>
          <View className="w-full flex-col items-center">
            <Button
              className="mt-5 w-full flex-row items-center justify-center"
              onPress={() => router.push("/sign-up")}
            >
              <Text className="text-md text-primary-foreground">Get Started</Text>
              <MoveRight size={20} color={primaryForeground} />
            </Button>
            <Button
              className="mt-5 w-full flex-row items-center justify-center"
              onPress={() => router.push("/onboarding")}
            >
              <Text className="text-md text-primary-foreground">How does this work?</Text>
              <MoveRight size={20} color={primaryForeground} />
            </Button>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
