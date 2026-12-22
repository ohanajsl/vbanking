import { View, Text } from "react-native";
import React from "react";
import { MoveRight, MoveUpRight } from "lucide-react-native";
import { LineChart } from "react-native-gifted-charts";
import { Button } from "./ui/button";
import { THEME } from "@/lib/theme";

export default function Chart() {
  const colors = THEME.light;
  const chartColor = `hsl(${colors.chart1})`;
  const chartFill = `hsl(${colors.chart4})`;
  const barData = [
    { value: 250, label: "M" },
    { value: 500, label: "T" },
    { value: 745, label: "W" },
    { value: 320, label: "T" },
    { value: 600, label: "F" },
    { value: 256, label: "S" },
    { value: 300, label: "S" },
  ];
  return (
    <View className="w-full justify-center">
      <View className="flex-row justify-around items-center mx-5 py-4 border border-border bg-card rounded-2xl">
        <Text className="text-foreground">Group Savings Overview</Text>
        <View className="bg-secondary rounded-3xl flex-row justify-center items-center w-28 h-10">
          <Text className="text-foreground">up: 15%</Text>
          <MoveUpRight color={chartColor} />
        </View>
      </View>
      <View className="items-center pt-5">
        <LineChart
          areaChart
          curved
          color={chartColor}
          data={barData}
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
      <View className="w-full flex-row justify-center items-center pt-10">
        <Button className="w-72 justify-center items-center bg-primary">
          <Text className="text-primary-foreground">See more statistics</Text>
          <MoveRight color={chartColor} />
        </Button>
      </View>
    </View>
  );
}
