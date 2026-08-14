"use client"

import React from "react"
import { TouchableOpacity, StyleSheet, Animated } from "react-native"
import { useTheme } from "./theme/ThemeProvider"
import { Ionicons } from "@expo/vector-icons"

const DekorToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme()
  const [animatedValue] = React.useState(new Animated.Value(theme === "dark" ? 1 : 0))

  React.useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: theme === "dark" ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start()
  }, [theme])

  const rotateInterpolate = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  })

  return (
    <TouchableOpacity style={styles.button} onPress={toggleTheme} activeOpacity={0.7}>
      <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
        {theme === "light" ? (
          <Ionicons name="moon-outline" size={22} color="white" />
        ) : (
          <Ionicons name="sunny-outline" size={22} color="white" />
        )}
      </Animated.View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  button: {
    padding: 8,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
})

export default DekorToggle

