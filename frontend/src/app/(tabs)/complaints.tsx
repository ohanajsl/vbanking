import { View, Text, KeyboardAvoidingView, ScrollView } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { authClient } from "@/lib/auth-client";
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button";
import { Pen } from "lucide-react-native";

export default function complaints() {
  const { data: session } = authClient.useSession();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView className="flex-1">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View className="flex-1">
            <View className="flex-1 flex-col items-center pt-10 px-5">
              <View className="w-full p-4 gap-2">
                <Text className="text-4xl">Have a problem?</Text>
                <View className="w-full flex-row items-start gap-3">
                  <Text className="text-2xl">send us a message</Text>
                  <Pen size={15} />
                </View>
              </View>
              <View className="w-full pt-6 gap-3">
                <Textarea
                  placeholder="Type your complaint here."
                />
                <View>
                  <Button className="lg:max-w-md">
                    <Text className="text-primary-foreground">Submit</Text>
                  </Button>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
