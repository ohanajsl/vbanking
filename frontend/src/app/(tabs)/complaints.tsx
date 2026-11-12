import { View, Text, KeyboardAvoidingView, ScrollView } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { authClient } from "@/lib/auth-client";

export default function complaints() {
  const { data: session } = authClient.useSession();

  return (
    <SafeAreaView className="flex-1 bg-emerald-200">
      <KeyboardAvoidingView className="flex-1">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View></View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
