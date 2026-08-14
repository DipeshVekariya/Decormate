import { Platform } from "react-native"
import IOSTabBarBackground from "./ios"
import AndroidTabBarBackground from "./android"
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs"
import { useSafeAreaInsets } from "react-native-safe-area-context"

// Export the appropriate component based on platform
const TabBarBackground = Platform.OS === "ios" ? IOSTabBarBackground : AndroidTabBarBackground

export default TabBarBackground

// Export the utility function
export function useBottomTabOverflow() {
  const tabHeight = useBottomTabBarHeight()
  const { bottom } = useSafeAreaInsets()
  return Platform.OS === "ios" ? tabHeight - bottom : 0
}

