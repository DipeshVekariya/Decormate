"use client"
import { TouchableOpacity, StyleSheet, View, Animated } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../../context/themeContext"
import { useEffect, useRef } from "react"

const ThemeToggle = () => {
  const { theme, toggleTheme, colors } = useTheme()
  const rotateAnim = useRef(new Animated.Value(0)).current
  
  // Animation effect when theme changes
  useEffect(() => {
    Animated.timing(rotateAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      rotateAnim.setValue(0)
    })
  }, [theme])
  
  // Interpolate rotation value
  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg']
  })

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={[
          styles.button, 
          { 
            backgroundColor: theme === "light" ? colors.background : colors.cardBackground,
            borderColor: colors.border
          }
        ]} 
        onPress={toggleTheme}
        activeOpacity={0.7}
      >
        <Animated.View style={{ transform: [{ rotate: spin }] }}>
          <Ionicons 
            name={theme === "light" ? "moon-outline" : "sunny-outline"} 
            size={22} 
            color={theme === "light" ? "#6E44FF" : "#FFB800"} 
          />
        </Animated.View>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginRight: 12,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    padding: 10,
    borderRadius: 50,
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
})

export default ThemeToggle