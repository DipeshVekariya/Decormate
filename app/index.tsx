"use client"

import "../utils/logger"
import { useEffect, useState } from "react"
import * as SplashScreen from "expo-splash-screen"
import { useTheme } from "../context/themeContext"
import { useAuth } from "../context/authContext"
import { StatusBar, View, Text } from "react-native"
import { Redirect } from "expo-router"
import { GestureHandlerRootView } from "react-native-gesture-handler"

// Keep splash screen visible while we check auth state
SplashScreen.preventAutoHideAsync()

export default function HomePage() {
  const { colors } = useTheme()
  const { user, loading, isAutoLoginChecked } = useAuth()
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    // Wait for both auth state and auto-login check to complete
    if (!loading && isAutoLoginChecked) {
      console.log("Auth state and auto-login check complete, user:", user ? "logged in" : "not logged in")

      // Hide splash screen once we've checked auth state
      setTimeout(() => {
        SplashScreen.hideAsync().catch(console.error)
        setInitializing(false)
      }, 500)
    }
  }, [loading, isAutoLoginChecked, user])

  // Show loading indicator while checking auth
  if (initializing || loading || !isAutoLoginChecked) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar backgroundColor={colors.background} barStyle={colors.statusBarStyle} />
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
          <Text style={{ color: colors.text }}>Loading...</Text>
        </View>
      </GestureHandlerRootView>
    )
  }

  // Redirect based on auth state
  if (user) {
    // User is logged in, redirect to tabs
    return <Redirect href="/(tabs)" />
  } else {
    // User is not logged in, redirect to WelcomeScreen
    return <Redirect href="/WelcomeScreen" />
  }
}

