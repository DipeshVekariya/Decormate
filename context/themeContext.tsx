"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { COLORS } from "../app/constants/index"
import type { StatusBarStyle } from "react-native"

// Define theme types
export type ThemeType = "light" | "dark"

// Define theme colors
export const themes = {
  light: {
    ...COLORS,
    background: COLORS.lightWhite,
    text: COLORS.black,
    cardBackground: COLORS.white,
    searchBackground: COLORS.secondary,
    tabBarBackground: COLORS.white,
    // Accent and price colors - Light mode uses dark green
    accent: "#3DD598",
    price: COLORS.primary, // Dark green (#2A4D50) in light mode
    bubbleUser: COLORS.primary, // Dark green for user bubbles in light mode
    bubbleBot: "#F2F3F5",
    border: "#E5E7EB",
    statusBarStyle: "dark-content" as StatusBarStyle,
  },
  dark: {
    ...COLORS,
    primary: COLORS.primary,
    secondary: "#2A2A2A",
    black: COLORS.white,
    white: "#1A1A1A",
    gray: "#999999",
    gray2: "#808080",
    lightWhite: "#0E0E0E",
    background: "#0E0E0E",
    text: COLORS.white,
    cardBackground: "#1E1E1E",
    searchBackground: "#2A2A2A",
    tabBarBackground: "#1A1A1A",
    // Accent and price colors - Dark mode uses light green
    accent: "#3DD598",
    price: "#3DD598", // Light green accent in dark mode
    bubbleUser: "#3DD598", // Light green for user bubbles in dark mode
    bubbleBot: "#2A2A2A",
    border: "#2C2C2E",
    statusBarStyle: "light-content" as StatusBarStyle,
  },
}

// Create the theme context
type ThemeContextType = {
  theme: ThemeType
  colors: typeof themes.light
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

// Theme provider component
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeType>("light")

  // Load saved theme on startup
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem("theme")
        if (savedTheme === "dark" || savedTheme === "light") {
          setTheme(savedTheme)
        }
      } catch (error) {
        console.error("Failed to load theme:", error)
      }
    }
    loadTheme()
  }, [])

  // Toggle between light and dark themes
  const toggleTheme = async () => {
    const newTheme = theme === "light" ? "dark" : "light"
    setTheme(newTheme)
    try {
      await AsyncStorage.setItem("theme", newTheme)
    } catch (error) {
      console.error("Failed to save theme:", error)
    }
  }

  // Get current theme colors
  const colors = themes[theme]

  return <ThemeContext.Provider value={{ theme, colors, toggleTheme }}>{children}</ThemeContext.Provider>
}

// Custom hook to use the theme
export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}

