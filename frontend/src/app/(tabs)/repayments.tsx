import {
  View,
  Text,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const repayments = () => {
  return (
    <SafeAreaView className="flex-1 bg-emerald-200">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "height" : "padding"}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View className="flex-1 justify-start items-center">
            <View className="w-full justify-center items-center gap-3 bg-emerald-300 mt-10 py-10 mx-5 rounded-3xl">
              <Text className="text-3xl">Original Loan</Text>
              <Text className="text-sm">Your original loan amount before interest is applied</Text>
              <View className="w-64 py-3 bg-emerald-50 justify-center items-center rounded-3xl">
                <Text>k1000</Text>
              </View>
              <Text className="text-3xl">Interest Bearing Loan</Text>
              <Text className="text-sm">Your loan amount After interest is applied</Text>
              <View className="w-64 py-3 bg-emerald-50 justify-center items-center rounded-3xl">
                <Text>k1000</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default repayments;
