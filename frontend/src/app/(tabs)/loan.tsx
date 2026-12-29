import {
  View,
  Text,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
} from "react-native";
import React, { useCallback, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import ReusableChart from "@/components/reusableChart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loanService, type Loan, type LoanPolicy, type LoanRequest } from "@/services/loan.service";

export default function LoanScreen() {
  const [toggle, setToggle] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("0.00");
  const [payout, setPayout] = useState("0.00");
  const [currentLoan, setCurrentLoan] = useState<Loan | null>(null);
  const [policy, setPolicy] = useState<LoanPolicy | null>(null);
  const [loanRequest, setLoanRequest] = useState<LoanRequest | null>(null);
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const requests = [
        loanService.getSavings(),
        loanService.getPayout(),
        loanService.getLoan(),
        loanService.getPolicies(),
        loanService.getLoanRequest(),
      ] as const;
      void Promise.allSettled(requests)
        .then((results) => {
          if (!active) return;
          if (results[0].status === "fulfilled") setSaving(results[0].value.data?.saving ?? "0.00");
          if (results[1].status === "fulfilled") setPayout(results[1].value.data);
          if (results[2].status === "fulfilled") setCurrentLoan(results[2].value.data);
          else setCurrentLoan(null);
          if (results[3].status === "fulfilled") setPolicy(results[3].value.data[0] ?? null);
          if (results[4].status === "fulfilled") setLoanRequest(results[4].value.data);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }, []),
  );

  async function submitRequest() {
    if (currentLoan || loanRequest) {
      setError(currentLoan ? "You already have an active loan." : "You already have a pending loan request.");
      return;
    }
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed < 100) {
      setError("Enter an amount of at least 100.");
      return;
    }
    try {
      setSubmitting(true);
      setError("");
      const response = await loanService.requestLoan(parsed);
      setLoanRequest(response.data);
      setMessage("Loan request submitted.");
      setAmount("");
      setToggle(false);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not submit the request.");
    } finally {
      setSubmitting(false);
    }
  }

  async function cancelRequest() {
    try {
      setSubmitting(true);
      setError("");
      await loanService.cancelLoanRequest();
      setLoanRequest(null);
      setMessage("Loan request cancelled.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not cancel the request.");
    } finally {
      setSubmitting(false);
    }
  }

  const savingsData = [
    { value: Number(saving), label: "Saved" },
    { value: Number(payout), label: "Payout" },
  ];
  const loanData = [
    { value: Number(currentLoan?.principal ?? "0"), label: "Principal" },
    { value: Number(currentLoan?.balance ?? "0"), label: "Balance" },
  ];
  const cannotRequest = loading || submitting || !!currentLoan || !!loanRequest;
  const requestDisabledReason = currentLoan
    ? "You already have an active loan."
    : loanRequest
      ? "You already have a pending loan request."
      : "";

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "height" : "padding"}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 112 }}
        >
          <View className="flex-1 w-full max-w-6xl self-center px-4 py-6 sm:px-6 lg:px-8">
            {loading ? (
              <View className="min-h-96 items-center justify-center">
                <ActivityIndicator size="large" />
              </View>
            ) : (
              <>
                <View className="mb-6">
                  <Text className="text-3xl font-semibold text-foreground">Savings & loans</Text>
                  <Text className="mt-1 text-sm text-muted-foreground">Your current account overview</Text>
                </View>

                <View className={Platform.OS === "web" ? "lg:flex-row gap-5" : "gap-5"}>
                  <View className="rounded-2xl border border-border bg-card p-5 lg:flex-1">
                    <ReusableChart data={savingsData} title="Savings overview" summary="Live" />
                    <View className="mt-5 flex-row flex-wrap gap-3">
                      <View className="min-w-36 flex-1 rounded-xl bg-secondary p-4">
                        <Text className="text-xs text-muted-foreground">Total savings</Text>
                        <Text className="mt-1 text-xl font-semibold text-foreground">K {saving}</Text>
                      </View>
                      <View className="min-w-36 flex-1 rounded-xl border border-border p-4">
                        <Text className="text-xs text-muted-foreground">Expected payout</Text>
                        <Text className="mt-1 text-xl font-semibold text-foreground">K {payout}</Text>
                      </View>
                    </View>
                  </View>

                  <View className="rounded-2xl border border-border bg-card p-5 lg:p-10 lg:w-96">
                    <ReusableChart data={loanData} title="Loan overview" summary="Live" />
                    <View className="mt-5 gap-3">
                      <View className="flex-row items-center justify-between rounded-xl bg-secondary px-4 py-3">
                        <Text className="text-sm text-muted-foreground">Rollover rate</Text>
                        <Text className="font-semibold">
                          {currentLoan
                            ? `${(Number(currentLoan.rollOverRate) * 100).toFixed(2)}%`
                            : policy
                              ? `${(Number(policy.rollOverRate) * 100).toFixed(2)}%`
                              : "Unavailable"}
                        </Text>
                      </View>
                      <Text className="text-xs text-muted-foreground">
                        {currentLoan
                          ? Number(currentLoan.principal) >= 30000
                            ? "For loans of K30,000 or more, the first rollover is after four months; the rate then applies monthly to the outstanding balance until repaid."
                            : "For loans below K30,000, the rollover rate applies monthly to the outstanding balance until repaid."
                          : "Rollover timing depends on the approved loan amount: K30,000 or more has its first rollover after four months; lower amounts follow the monthly schedule."}
                      </Text>
                      <View className="rounded-xl border border-border px-4 py-3">
                        {currentLoan?.rolloverPeriodsApplied ? (
                          <Text className="text-sm text-foreground">
                            The {((Number(currentLoan.rollOverRate) * 100).toFixed(2))}% rollover was applied{" "}
                            {currentLoan.lastRolloverAt
                              ? `on ${new Date(currentLoan.lastRolloverAt).toLocaleDateString()}.`
                              : `${currentLoan.rolloverPeriodsApplied} time(s).`}{" "}
                            It is included in your current balance.
                          </Text>
                        ) : (
                          <Text className="text-sm text-muted-foreground">
                            {currentLoan
                              ? "No rollover has been applied yet."
                              : "Rollover details appear after a loan is issued."}
                          </Text>
                        )}
                        {currentLoan?.nextRolloverAt ? (
                          <Text className="mt-1 text-xs text-muted-foreground">
                            Next expected rollover: {new Date(currentLoan.nextRolloverAt).toLocaleDateString()}
                          </Text>
                        ) : null}
                      </View>
                      <View className="rounded-xl border border-border px-4 py-4">
                        <Text className="text-xs text-muted-foreground">Current balance</Text>
                        <Text className="mt-1 text-2xl font-semibold">K {currentLoan?.balance ?? "0.00"}</Text>
                      </View>
                      {currentLoan?.dueDate ? (
                        <View className="gap-2 rounded-xl border border-border px-4 py-3">
                          <View className="flex-row justify-between">
                            <View>
                              <Text className="text-xs text-muted-foreground">Due date</Text>
                              <Text className="mt-1 font-medium">
                                {new Date(currentLoan.dueDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                              </Text>
                            </View>
                            <View className="items-end">
                              <Text className="text-xs text-muted-foreground">
                                {currentLoan.loanStatus === "defaulted" ? "Defaulted" : "Remaining"}
                              </Text>
                              <Text className="mt-1 font-medium">
                                {currentLoan.daysRemaining === null
                                  ? "Unavailable"
                                  : currentLoan.loanStatus === "defaulted"
                                    ? "11-month term ended"
                                    : `${currentLoan.daysRemaining}d`}
                              </Text>
                            </View>
                          </View>
                          <Text className={`text-xs ${currentLoan.loanStatus === "defaulted" ? "text-destructive" : "text-muted-foreground"}`}>
                            {currentLoan.loanStatus === "defaulted"
                              ? "This loan is in default because it was not repaid by the 11-month due date."
                              : "Repay by the 11-month due date to avoid default."}
                          </Text>
                        </View>
                      ) : (
                        <Text className="py-2 text-center text-sm text-muted-foreground">No due date set</Text>
                      )}
                    </View>
                  </View>
                </View>

                <View className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
                  <View className="mb-5">
                    <Text className="text-xl font-semibold">Loan request</Text>
                    <Text className="mt-1 text-sm text-muted-foreground">Request or cancel your pending application</Text>
                  </View>
                  <View className="gap-3">
                    <View className="flex-row justify-between border-b border-border pb-3">
                      <Text className="text-muted-foreground">Amount</Text>
                      <Text className="font-medium">{loanRequest ? `K ${loanRequest.amount}` : "None"}</Text>
                    </View>
                    <View className="flex-row justify-between border-b border-border pb-3">
                      <Text className="text-muted-foreground">Status</Text>
                      <Text className="font-medium">{loanRequest?.loanRequestStatus ?? "No active request"}</Text>
                    </View>
                    {loanRequest ? (
                      <Button variant="outline" disabled={submitting} onPress={cancelRequest} className="mt-2">
                        <Text className="text-foreground">{submitting ? "Cancelling..." : "Cancel request"}</Text>
                      </Button>
                    ) : (
                      <Button disabled={cannotRequest} onPress={() => setToggle((prev) => !prev)} className="mt-2">
                        <Text className="text-primary-foreground">{submitting ? "Submitting..." : "Request loan"}</Text>
                      </Button>
                    )}
                    {requestDisabledReason ? (
                      <Text className="text-center text-sm text-muted-foreground">{requestDisabledReason}</Text>
                    ) : null}
                    {toggle && !loanRequest ? (
                      <View className="mt-2 gap-3 border-t border-border pt-5">
                        <Input
                          keyboardType="numeric"
                          placeholder="Enter amount to request"
                          editable={!cannotRequest}
                          value={amount}
                          onChangeText={(value) => { setAmount(value); setError(""); setMessage(""); }}
                        />
                        <Button
                          disabled={cannotRequest || !Number.isFinite(Number(amount)) || Number(amount) < 100}
                          onPress={submitRequest}
                        >
                          <Text className="text-primary-foreground">{submitting ? "Submitting..." : "Submit request"}</Text>
                        </Button>
                      </View>
                    ) : null}
                    {error ? <Text className="text-center text-sm text-destructive">{error}</Text> : null}
                    {message ? <Text className="text-center text-sm text-foreground">{message}</Text> : null}
                  </View>
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
