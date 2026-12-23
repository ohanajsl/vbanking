import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const steps = [
  {
    title: "Create and manage your account",
    description:
      "Register with your details, keep your profile up to date, and use the app to view your account activity.",
  },
  {
    title: "Build your savings",
    description:
      "Record savings through the group process. Your dashboard shows your savings and an estimate of your payout.",
  },
  {
    title: "Request a loan",
    description:
      "Submit the amount you need and follow the request status in the Loans section. A request is reviewed before any funds are issued.",
  },
  {
    title: "Review your loan and repayment",
    description:
      "When a loan is issued, its balance, rollover information, and due date appear in your account. Repayment activity is shown in the Repayments section.",
  },
  {
    title: "Keep track of key dates",
    description:
      "Loans have an 11-month repayment term. A loan that remains unpaid after its due date is considered in default. The rollover rate is 15% on the outstanding balance; loans below K30,000 follow a monthly rollover schedule, while loans of K30,000 or more have their first rollover after four months and then roll over monthly until repaid.",
  },
  {
    title: "Get support",
    description:
      "Use the Help section to raise a complaint or ask for assistance with your account.",
  },
];

export default function HowItWorksScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}>
        <View className="mx-auto w-full max-w-3xl gap-5 px-5 py-6">
          <View className="gap-2">
            <Text className="text-3xl font-semibold text-foreground">
              How vbanking works
            </Text>
            <Text className="text-sm leading-6 text-muted-foreground">
              A practical guide to using your account, savings, and loan
              features. The app shows your account information and important
              dates without exposing internal processing details.
            </Text>
          </View>
          {steps.map((step, index) => (
            <View
              key={step.title}
              className="gap-2 rounded-2xl border border-border bg-card p-5"
            >
              <Text className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Step {index + 1}
              </Text>
              <Text className="text-lg font-semibold text-foreground">
                {step.title}
              </Text>
              <Text className="text-sm leading-6 text-muted-foreground">
                {step.description}
              </Text>
            </View>
          ))}
          <Text className="px-1 text-xs leading-5 text-muted-foreground">
            If you have questions about a specific decision or transaction,
            contact the group administrator through the Help section.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
