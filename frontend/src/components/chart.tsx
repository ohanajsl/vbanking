import { View, Text } from "react-native";
import React from "react";
import { MoveRight, MoveUp, MoveUpRight } from "lucide-react-native";
import { LineChart } from "react-native-gifted-charts";
import { Button } from "./ui/button";

export default function Chart() {
  const barData = [
    { value: 250, label: "M" },
    { value: 500, label: "T", frontColor: "#12ff81" },
    { value: 745, label: "W", frontColor: "#177AD5" },
    { value: 320, label: "T" },
    { value: 600, label: "F", frontColor: "#177AD5" },
    { value: 256, label: "S" },
    { value: 300, label: "S" },
  ];
  return (
    <View className="w-full justify-center">
      <View className="flex-row justify-around items-center mx-5 py-4 border border-emerald-200 bg-emerald-300 rounded-2xl">
        <Text>Group Savings Overview</Text>
        <View className="bg-emerald-50 rounded-3xl flex-row justify-center items-center w-28 h-10">
          <Text className="text-green-600">up: 15%</Text>
          <MoveUpRight color="green" />
        </View>
      </View>
      <View className="items-center pt-5">
        <LineChart
          areaChart
          curved
          color="green"
          data={barData}
          noOfSections={5}
          xAxisThickness={0}
          yAxisThickness={0.2}
          hideRules
          showYAxisIndices
          isAnimated
          animationDuration={1300}
          startFillColor="#A7F3D0"
        />
      </View>
      <View className="w-full flex-row justify-center items-center pt-10">
        <Button className="w-72 justify-center items-center bg-emerald-300">
          <Text>See more statistics</Text>
          <MoveRight />
        </Button>
      </View>
    </View>
  );
}
