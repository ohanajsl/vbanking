// src/components/theme-provider.tsx
import { View, type ViewProps } from "react-native";
import { vars } from "nativewind";
import { NAV_THEME_VARS } from "@/lib/theme";

export function AppThemeProvider({ children, ...props }: ViewProps) {
  return (
    <View style={[vars(NAV_THEME_VARS.light)]} className="flex-1" {...props}>
      {children}
    </View>
  );
}
