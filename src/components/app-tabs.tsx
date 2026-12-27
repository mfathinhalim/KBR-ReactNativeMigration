import { useTheme } from "@/hooks/use-theme";
import { NativeTabs } from "expo-router/native-tabs";
import { useColorScheme } from "react-native";

export default function AppTabs() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const theme = useTheme();

  const colors = {
    background: isDark ? "#241D1B" : "#F4EDDF",
    indicator: isDark ? "#49312F" : "#E9DDC9",
    selected: isDark ? "#D9B77D" : "#713D3B",
    unselected: isDark ? "#A99A8D" : "#8C8174",
  };

  return (
    <NativeTabs
      backgroundColor={theme.background}
      indicatorColor={colors.indicator}
      tintColor={colors.selected}
      labelStyle={{
        selected: {
          color: colors.selected,
        },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Beranda</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require("@/assets/images/tabIcons/home.png")}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>Kosakata</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require("@/assets/images/tabIcons/explore.png")}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
