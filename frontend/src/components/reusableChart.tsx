import { View, Text } from "react-native";
import React from "react";
import { MoveUpRight } from "lucide-react-native";
import { LineChart } from "react-native-gifted-charts";
import { THEME } from "@/lib/theme";

type ChartItem = {
  value: number;
  label?: string;
  frontColor?: string;
};

interface chartProp {
  data: ChartItem[];
  title: string;
}

export default function ReusableChart({ data, title }: chartProp) {
  const colors = THEME.light;
  const chartColor = `hsl(${colors.chart1})`;
  const chartFill = `hsl(${colors.chart4})`;

  return (
    <View className="w-full justify-center">
      <View className="flex-row gap-3 justify-around items-center mx-5 py-4 px-4 border border-border bg-secondary rounded-2xl">
        <Text className="text-foreground">{title}</Text>
        <View className="bg-card rounded-3xl flex-row justify-center items-center flex-1 h-10">
          <Text className="text-foreground">15%</Text>
          <MoveUpRight color={chartColor} />
        </View>
      </View>
      <View className="items-center pt-5">
        <LineChart
          areaChart
          curved
          color={chartColor}
          data={data}
          noOfSections={5}
          xAxisThickness={0}
          yAxisThickness={0.2}
          hideRules
          showYAxisIndices
          isAnimated
          animationDuration={1300}
          startFillColor={chartFill}
        />
      </View>
    </View>
  );
}
