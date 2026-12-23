import {
  View,
  Text,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { loanService, type Loan, type Repayment } from "@/services/loan.service";

const repayments = () => {
  const [loading, setLoading] = useState(true);
  const [loan, setLoan] = useState<Loan | null>(null);
  const [items, setItems] = useState<Repayment[]>([]);

  useEffect(() => {
    Promise.allSettled([
      loanService.getLoan(),
      loanService.getRepayments(),
    ]).then(([loanResult, repaymentResult]) => {
      if (loanResult.status === "fulfilled") setLoan(loanResult.value.data);
      if (repaymentResult.status === "fulfilled") setItems(repaymentResult.value.data);
      setLoading(false);
    });
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "height" : "padding"}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View className="flex-1 w-full self-center max-w-3xl px-5 py-8">
            {loading ? (
              <View className="py-20 items-center"><ActivityIndicator /></View>
            ) : (
              <>
                <View className="gap-3 border border-border bg-secondary p-6 rounded-2xl">
                  <Text className="text-xl font-semibold">Loan balance</Text>
                  <View className="flex-row flex-wrap gap-3">
                    <View className="flex-1 min-w-40 bg-card border border-border p-4 rounded-xl">
                      <Text className="text-sm text-muted-foreground">Original principal</Text>
                      <Text className="text-2xl font-semibold mt-1">K {loan?.principal ?? "0.00"}</Text>
                    </View>
                    <View className="flex-1 min-w-40 bg-card border border-border p-4 rounded-xl">
                      <Text className="text-sm text-muted-foreground">Current balance</Text>
                      <Text className="text-2xl font-semibold mt-1">K {loan?.balance ?? "0.00"}</Text>
                    </View>
                  </View>
                </View>
                <View className="mt-5 border border-border rounded-2xl p-5">
                  <Text className="text-xl font-semibold mb-4">Repayment history</Text>
                  {items.length === 0 ? (
                    <Text className="text-muted-foreground">No repayments recorded.</Text>
                  ) : (
                    items.map((item) => (
                      <View key={item.repaymentsId} className="flex-row justify-between border-t border-border py-4">
                        <View>
                          <Text className="font-medium">K {item.amount}</Text>
                          <Text className="text-sm text-muted-foreground">{item.status}</Text>
                        </View>
                        <Text className="text-sm text-muted-foreground">
                          {item.paidAt ? new Date(item.paidAt).toLocaleDateString() : "Pending"}
                        </Text>
                      </View>
                    ))
                  )}
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default repayments;
