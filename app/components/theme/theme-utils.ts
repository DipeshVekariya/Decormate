"use client"

import { useTheme } from "./ThemeProvider"
import { StyleSheet } from "react-native"

// Define theme type with gradients
interface ThemeColors {
  background: string
  surface: string
  primary: string
  primaryGradient: string[]
  secondary: string
  secondaryGradient: string[]
  accent: string
  accentGradient: string[]
  error: string
  text: string
  textSecondary: string
  border: string
  card: string
  cardGradient: string[]
  inputBackground: string
  shadow: string
  tabBarBackground: string // Added this property
}

// Define theme colors with a more vibrant, trendy palette
export const lightTheme: ThemeColors = {
  background: "#FFFFFF",
  surface: "#F8FAFF",
  primary: "#1D4E4F", // New teal color from the image
  primaryGradient: ["#1D4E4F", "#17403F"],
  secondary: "#2A7D7F", // Lighter teal for contrast
  secondaryGradient: ["#2A7D7F", "#1D4E4F"],
  accent: "#FF9F5A", // Warm orange accent for contrast
  accentGradient: ["#FF9F5A", "#FF8A3D"],
  error: "#FF4757",
  text: "#2D3436",
  textSecondary: "#636E72",
  border: "#DFE6E9",
  card: "#FFFFFF",
  cardGradient: ["#FFFFFF", "#F9FAFD"],
  inputBackground: "#F1F2F6",
  shadow: "rgba(0, 0, 0, 0.1)",
  tabBarBackground: "#FFFFFF", // Added this property with a value
}

// Keep the dark theme as is
export const darkTheme: ThemeColors = {
  background: "#121212",
  surface: "#1E1E24",
  primary: "#21AF85",
  primaryGradient: ["#21AF85", "#1A9E78"],
  secondary: "#34C3BE",
  secondaryGradient: ["#34C3BE", "#21AF85"],
  accent: "#FF9F5A",
  accentGradient: ["#FF9F5A", "#FF8A3D"],
  error: "#FF6B81",
  text: "#F5F6FA",
  textSecondary: "#BDC3C7",
  border: "#2F3542",
  card: "#2F3542",
  cardGradient: ["#2F3542", "#353B48"],
  inputBackground: "#353B48",
  shadow: "rgba(0, 0, 0, 0.3)",
  tabBarBackground: "#1E1E24", // Added this property with a value
}

// Hook to get current theme colors
export const useThemeColors = () => {
  const { theme } = useTheme()
  return theme === "light" ? lightTheme : darkTheme
}

// Helper to create theme-aware styles
export const createThemedStyles = <T extends StyleSheet.NamedStyles<T>>(stylesCallback: (colors: ThemeColors) => T) => {
  return () => {
    const colors = useThemeColors()
    return StyleSheet.create(stylesCallback(colors))
  }
}

// Default export to satisfy Expo Router requirements
const ThemeUtils = {
  lightTheme,
  darkTheme,
  useThemeColors,
  createThemedStyles
};

export default ThemeUtils;
