"use client"

import type React from "react"
import { createContext, useState, useContext, type ReactNode } from "react"

// Define theme types
type ThemeType = "light" | "dark"

// Create the context with default values
interface ThemeContextType {
  theme: ThemeType
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "light",
  toggleTheme: () => {},
})

// Create a hook to use the theme context
export const useTheme = () => useContext(ThemeContext)

// Create the ThemeProviderDekor component
interface ThemeProviderDekorProps {
  children: ReactNode
  defaultTheme?: ThemeType
}

export const ThemeProviderDekor: React.FC<ThemeProviderDekorProps> = ({ children, defaultTheme = "light" }) => {
  const [theme, setTheme] = useState<ThemeType>(defaultTheme)

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"))
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

// Default export to satisfy Expo Router requirements
export default ThemeProviderDekor;
