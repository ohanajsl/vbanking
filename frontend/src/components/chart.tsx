import { View, Text, useWindowDimensions } from "react-native";
import React from "react";
import { MoveRight, MoveUpRight } from "lucide-react-native";
import { LineChart } from "react-native-gifted-charts";
import { Button } from "./ui/button";
import { THEME } from "@/lib/theme";

type ChartItem = {
  value: number;
  label?: string;
};

type ChartProps = {
  data?: ChartItem[];
  title?: string;
  summary?: string;
  onSeeMore?: () => void;
};

export default function Chart({ data = [], title = "Group Savings Overview", summary, onSeeMore }: ChartProps) {
  const colors = THEME.light;
  const chartColor = `hsl(${colors.chart1})`;
  const chartFill = `hsl(${colors.chart4})`;
  const { width } = useWindowDimensions();
  const chartWidth = Math.max(260, Math.min(width - 72, 620));
  const chartData = data.length ? data : [{ value: 0, label: "No data" }];
  return (
    <View className="w-full">
      <View className="mx-5 flex-row items-center justify-between">
        <Text className="font-semibold text-foreground">{title}</Text>
        <View className="h-8 flex-row items-center rounded-full border border-border bg-secondary px-3">
          <Text className="mr-1 text-xs text-muted-foreground">{summary ?? "Live"}</Text>
          <MoveUpRight size={14} color={chartColor} />
        </View>
      </View>
      <View className="items-center px-3 pt-4">
        <LineChart
          areaChart
          curved
          color={chartColor}
          data={chartData}
          width={chartWidth}
          height={210}
          initialSpacing={24}
          endSpacing={24}
          spacing={chartWidth / Math.max(chartData.length, 1) - 12}
          noOfSections={4}
          maxValue={Math.max(...chartData.map((item) => item.value), 1) * 1.25}
          xAxisThickness={0}
          yAxisThickness={0}
          yAxisTextStyle={{ color: "hsl(0 0% 55%)", fontSize: 10 }}
          xAxisLabelTextStyle={{ color: "hsl(0 0% 55%)", fontSize: 10 }}
          hideRules
          isAnimated
          animationDuration={900}
          startFillColor={chartFill}
          endFillColor="hsl(0 0% 100%)"
          startOpacity={0.35}
          endOpacity={0.02}
        />
      </View>
      <View className="w-full flex-row justify-center items-center pt-10">
        <Button className="w-72 justify-center items-center bg-primary" onPress={onSeeMore}>
          <Text className="text-primary-foreground">See more statistics</Text>
          <MoveRight color={`hsl(${colors.primaryForeground})`} />
        </Button>
      </View>
    </View>
  );
}
