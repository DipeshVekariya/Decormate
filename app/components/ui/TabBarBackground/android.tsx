import { View, StyleSheet } from "react-native"
import { useThemeColors } from "../../theme/theme-utils"

export default function AndroidTabBarBackground() {
  const colors = useThemeColors()

  return <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.tabBarBackground || colors.background }]} />
}

