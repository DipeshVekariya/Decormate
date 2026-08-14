"use client"

import { useState, useEffect, useRef } from "react"
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  type KeyboardAvoidingViewProps,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { router, useLocalSearchParams } from "expo-router"
import {
  verifyCode,
  generateVerificationCode,
  storeVerificationCode,
  sendVerificationEmail,
} from "../utils/email-verification"
import { useAuth } from "../context/authContext"

export default function VerifyEmailScreen() {
  const params = useLocalSearchParams()
  const email = params.email as string
  const displayName = params.displayName as string
  const password = params.password as string

  const [code, setCode] = useState<string>("")
  const [loading, setLoading] = useState<boolean>(false)
  const [resending, setResending] = useState<boolean>(false)
  const [timeLeft, setTimeLeft] = useState<number>(600) // 10 minutes in seconds
  const [codeError, setCodeError] = useState<string | null>(null)

  const { signUp } = useAuth()
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Start the countdown timer
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // Format the time left into minutes and seconds
  const formatTimeLeft = () => {
    const minutes = Math.floor(timeLeft / 60)
    const seconds = timeLeft % 60
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`
  }

  const handleVerify = async () => {
    if (code.length !== 6) {
      setCodeError("Please enter a valid 6-digit code")
      return
    }

    setCodeError(null)
    setLoading(true)

    try {
      const isValid = await verifyCode(email, code)

      if (isValid) {
        // Show success alert and navigate only after user clicks OK
        Alert.alert("Congratulations!", "Your email has been verified. Explore the app now!", [
          {
            text: "OK",
            onPress: async () => {
              try {
                // Create the user account now that email is verified
                await signUp(email, password, displayName)

                // Log successful account creation
                console.log(`✅ User account created for ${email}`)

                // Navigate to home page after user clicks OK
                router.replace("./DecorMate")
              } catch (error) {
                console.error("Error creating account:", error)
                Alert.alert("Account Creation Failed", "There was an error creating your account. Please try again.")
              }
            },
          },
        ])
      } else {
        // Code didn't match
        setCodeError("Invalid verification code. Please try again.")

        // Log failed verification attempt
        console.log(`❌ Failed verification attempt for ${email}`)
      }
    } catch (error) {
      console.error("Verification error:", error)
      Alert.alert("Verification Failed", "An error occurred during verification. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleResendCode = async () => {
    setResending(true)
    setCodeError(null)

    try {
      const newCode = generateVerificationCode()
      await storeVerificationCode(email, newCode)
      const sent = await sendVerificationEmail(email, displayName, newCode, router)

      if (sent) {
        Alert.alert("Code Sent", "A new verification code has been sent to your email.")

        // Reset the timer
        setTimeLeft(600)
        if (timerRef.current) clearInterval(timerRef.current)
        timerRef.current = setInterval(() => {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              if (timerRef.current) clearInterval(timerRef.current)
              return 0
            }
            return prev - 1
          })
        }, 1000)
      } else {
        Alert.alert("Error", "Failed to send verification code. Please try again.")
      }
    } catch (error) {
      console.error("Error resending code:", error)
      Alert.alert("Error", "Failed to send verification code. Please try again.")
    } finally {
      setResending(false)
    }
  }

  // Explicitly define the behavior type
  const keyboardBehavior: KeyboardAvoidingViewProps["behavior"] = Platform.OS === "ios" ? "padding" : "height"

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={keyboardBehavior} style={styles.keyboardAvoid}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#000" />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <Text style={styles.title}>Verify Your Email</Text>
            <Text style={styles.subtitle}>We've sent a 6-digit verification code to {email}</Text>

            <View style={styles.codeContainer}>
              <TextInput
                style={styles.codeInput}
                value={code}
                onChangeText={setCode}
                placeholder="Enter 6-digit code"
                keyboardType="number-pad"
                maxLength={6}
                autoFocus
              />
              {codeError && <Text style={styles.errorText}>{codeError}</Text>}
            </View>

            <View style={styles.timerContainer}>
              <Text style={styles.timerText}>Code expires in: {formatTimeLeft()}</Text>
            </View>

            <TouchableOpacity
              style={[styles.verifyButton, (loading || code.length !== 6) && styles.disabledButton]}
              onPress={handleVerify}
              disabled={loading || code.length !== 6}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.verifyButtonText}>Verify & Continue</Text>
              )}
            </TouchableOpacity>

            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>Didn't receive the code? </Text>
              <TouchableOpacity
                onPress={handleResendCode}
                disabled={resending || timeLeft > 540} // Allow resend after 1 minute
              >
                <Text style={[styles.resendButtonText, (resending || timeLeft > 540) && styles.disabledText]}>
                  {resending ? "Sending..." : "Resend Code"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    paddingTop: 10,
  },
  backButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 30,
  },
  codeContainer: {
    marginBottom: 20,
  },
  codeInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 15,
    fontSize: 18,
    letterSpacing: 5,
    textAlign: "center",
  },
  errorText: {
    color: "#FF3B30",
    marginTop: 8,
  },
  timerContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  timerText: {
    fontSize: 14,
    color: "#666",
  },
  verifyButton: {
    backgroundColor: "#151E2F",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginBottom: 20,
  },
  disabledButton: {
    backgroundColor: "#A0A0A0",
  },
  verifyButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
  },
  resendContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  resendText: {
    fontSize: 14,
    color: "#666",
  },
  resendButtonText: {
    fontSize: 14,
    color: "#151E2F",
    fontWeight: "500",
  },
  disabledText: {
    color: "#A0A0A0",
  },
})

