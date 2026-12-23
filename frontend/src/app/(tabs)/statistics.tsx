import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import ReusableChart from "@/components/reusableChart";
import {
  loanService,
  type GroupStatistics,
  type GroupStatisticsMember,
} from "@/services/loan.service";

type MemberFilter = "all" | "active" | "defaulted";

function formatMoney(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : value;
}

function statusStyle(status: string) {
  if (status === "defaulted" || status === "overdue") {
    return "border-destructive/30 bg-destructive/10 text-destructive";
  }
  if (status === "active") {
    return "border-border bg-secondary text-foreground";
  }
  return "border-border bg-background text-muted-foreground";
}

function MemberCard({ member }: { member: GroupStatisticsMember }) {
  const status = member.loan?.status ?? "no active loan";

  return (
    <View className="gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground">{member.name}</Text>
          <Text className="mt-1 text-xs text-muted-foreground">
            Savings · K {formatMoney(member.savings)}
          </Text>
        </View>
        <View className={`rounded-full border px-3 py-1 ${statusStyle(status)}`}>
          <Text className="text-xs font-medium capitalize">{status}</Text>
        </View>
      </View>

      <View className="flex-row flex-wrap gap-3 border-t border-border pt-3">
        <View className="min-w-32 flex-1">
          <Text className="text-xs text-muted-foreground">Estimated payout</Text>
          <Text className="mt-1 font-semibold">K {formatMoney(member.payout)}</Text>
        </View>
        <View className="min-w-32 flex-1">
          <Text className="text-xs text-muted-foreground">Current loan balance</Text>
          <Text className="mt-1 font-semibold">
            {member.loan ? `K ${formatMoney(member.loan.balance)}` : "—"}
          </Text>
        </View>
      </View>

      {member.loan ? (
        <View className="flex-row flex-wrap justify-between gap-2 rounded-xl bg-secondary px-3 py-3">
          <Text className="text-xs text-muted-foreground">
            Principal · K {formatMoney(member.loan.principal)}
          </Text>
          <Text className="text-xs text-muted-foreground">
            {member.loan.dueDate
              ? `Due ${new Date(member.loan.dueDate).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}`
              : "No due date"}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export default function Statistics() {
  const [statistics, setStatistics] = useState<GroupStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<MemberFilter>("all");

  async function loadStatistics() {
    setLoading(true);
    setError("");
    try {
      const response = await loanService.getGroupStatistics();
      setStatistics(response.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load group statistics.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadStatistics();
  }, []);

  const members = useMemo(() => {
    const users = statistics?.users ?? [];
    if (filter === "active") {
      return users.filter((member) =>
        member.loan?.status === "active" || member.loan?.status === "overdue"
      );
    }
    if (filter === "defaulted") {
      return users.filter((member) => member.loan?.status === "defaulted");
    }
    return users;
  }, [filter, statistics]);

  const chartData = statistics
    ? [
        { value: Number(statistics.totalCashpot), label: "Cashpot" },
        { value: Number(statistics.totalPayout), label: "Payouts" },
        { value: Number(statistics.outstandingLoanBalance), label: "Loans" },
      ]
    : [];

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 112 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="w-full max-w-5xl self-center gap-5 px-4 py-6 sm:px-6 lg:px-8">
          <View>
            <Text className="text-3xl font-semibold text-foreground">Group statistics</Text>
            <Text className="mt-1 text-sm text-muted-foreground">
              Cashpot, estimated member payouts, and loan overview
            </Text>
          </View>

          {loading ? (
            <View className="min-h-72 items-center justify-center">
              <ActivityIndicator size="large" />
            </View>
          ) : error ? (
            <View className="items-center gap-3 rounded-2xl border border-border bg-card p-6">
              <Text className="text-center text-destructive">{error}</Text>
              <Button variant="outline" onPress={() => void loadStatistics()}>
                <Text className="text-foreground">Try again</Text>
              </Button>
            </View>
          ) : statistics ? (
            <>
              <View className="flex-row flex-wrap gap-3">
                <View className="min-w-40 flex-1 rounded-2xl border border-border bg-card p-4">
                  <Text className="text-xs text-muted-foreground">Total cashpot</Text>
                  <Text className="mt-2 text-2xl font-semibold">K {formatMoney(statistics.totalCashpot)}</Text>
                </View>
                <View className="min-w-40 flex-1 rounded-2xl border border-border bg-card p-4">
                  <Text className="text-xs text-muted-foreground">Total estimated payouts</Text>
                  <Text className="mt-2 text-2xl font-semibold">K {formatMoney(statistics.totalPayout)}</Text>
                </View>
                <View className="min-w-40 flex-1 rounded-2xl border border-border bg-card p-4">
                  <Text className="text-xs text-muted-foreground">Outstanding loan balance</Text>
                  <Text className="mt-2 text-2xl font-semibold">K {formatMoney(statistics.outstandingLoanBalance)}</Text>
                </View>
              </View>

              <View className="rounded-2xl border border-border bg-card py-5">
                <ReusableChart data={chartData} title="Group financial overview" summary="Live" />
              </View>

              <View className="gap-4 rounded-2xl border border-border bg-secondary p-4 sm:p-5">
                <View className="flex-row flex-wrap justify-between gap-3">
                  <View>
                    <Text className="text-xl font-semibold">Members</Text>
                    <Text className="mt-1 text-sm text-muted-foreground">
                      {statistics.totalMembers} members · {statistics.activeLoanCount} active · {statistics.overdueLoanCount} overdue · {statistics.defaultedLoanCount} defaulted
                    </Text>
                  </View>
                </View>
                <View className="flex-row gap-2">
                  {([
                    ["all", "All"],
                    ["active", "Current loans"],
                    ["defaulted", "Defaulted"],
                  ] as const).map(([value, label]) => (
                    <Button
                      key={value}
                      size="sm"
                      variant={filter === value ? "default" : "outline"}
                      onPress={() => setFilter(value)}
                    >
                      <Text className={filter === value ? "text-primary-foreground" : "text-foreground"}>
                        {label}
                      </Text>
                    </Button>
                  ))}
                </View>
                {members.length ? (
                  <View className="gap-3">
                    {members.map((member) => (
                      <MemberCard key={member.id} member={member} />
                    ))}
                  </View>
                ) : (
                  <Text className="py-6 text-center text-sm text-muted-foreground">
                    No members match this filter.
                  </Text>
                )}
              </View>
            </>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
