"use client"

import { useState, useEffect } from "react"
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, ActivityIndicator, Alert } from "react-native"
import { router, useLocalSearchParams } from "expo-router"
import { useAuth } from "../context/authContext"
import { Ionicons } from "@expo/vector-icons"

export default function CompleteSignupScreen() {
  const params = useLocalSearchParams()
  const email = params.email as string
  const displayName = params.displayName as string
  const password = params.password as string
  const verified = params.verified === "true"

  const [loading, setLoading] = useState<boolean>(false)
  const { signUp } = useAuth()

  useEffect(() => {
    // If not verified, redirect back to signup
    if (!verified) {
      Alert.alert("Verification Required", "Please verify your email before completing signup.", [
        { text: "OK", onPress: () => router.replace("./signup") },
      ])
    }
  }, [verified])

  const handleCompleteSignup = async () => {
    if (!verified) {
      Alert.alert("Verification Required", "Please verify your email before completing signup.")
      return
    }

    setLoading(true)

    try {
      await signUp(email, password, displayName)
      // Navigate to home screen after successful signup
      router.replace("/(tabs)")
    } catch (error) {
      console.error("Error completing signup:", error)
      Alert.alert("Signup Failed", "An error occurred during signup. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.successIconContainer}>
          <Ionicons name="checkmark-circle" size={80} color="#4CAF50" />
        </View>

        <Text style={styles.title}>Email Verified!</Text>
        <Text style={styles.subtitle}>
          Your email has been successfully verified. You can now complete your signup.
        </Text>

        <View style={styles.userInfoContainer}>
          <View style={styles.userInfoItem}>
            <Text style={styles.userInfoLabel}>Name:</Text>
            <Text style={styles.userInfoValue}>{displayName}</Text>
          </View>
          <View style={styles.userInfoItem}>
            <Text style={styles.userInfoLabel}>Email:</Text>
            <Text style={styles.userInfoValue}>{email}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.completeButton} onPress={handleCompleteSignup} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.completeButtonText}>Complete Signup</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  successIconContainer: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
    fontFamily: "Inter-Bold",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 30,
    textAlign: "center",
    fontFamily: "Inter-Regular",
  },
  userInfoContainer: {
    width: "100%",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 20,
    marginBottom: 30,
  },
  userInfoItem: {
    flexDirection: "row",
    marginBottom: 10,
  },
  userInfoLabel: {
    fontSize: 16,
    fontWeight: "600",
    width: 60,
    fontFamily: "Inter-SemiBold",
  },
  userInfoValue: {
    fontSize: 16,
    flex: 1,
    fontFamily: "Inter-Regular",
  },
  completeButton: {
    backgroundColor: "#151E2F",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    width: "100%",
  },
  completeButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
    fontFamily: "Inter-SemiBold",
  },
})

