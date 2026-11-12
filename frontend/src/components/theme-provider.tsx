// src/components/theme-provider.tsx
import { View, type ViewProps, useColorScheme } from "react-native";
import { vars } from "nativewind";
import { NAV_THEME_VARS } from "@/lib/theme";

export function AppThemeProvider({ children, ...props }: ViewProps) {
  const colorScheme = useColorScheme();
  const varsToApply =
    colorScheme === "dark" ? NAV_THEME_VARS.dark : NAV_THEME_VARS.light;

  return (
    <View style={[vars(varsToApply)]} className="flex-1" {...props}>
      {children}
    </View>
  );
}
