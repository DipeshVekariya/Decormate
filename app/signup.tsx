"use client"

import { useState } from "react"
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { useAuth } from "../context/authContext"
import { storeUserData, syncUserWithMongoDB, USER_DATA_KEY } from "../utils/auth-api"
import AsyncStorage from "@react-native-async-storage/async-storage"
import type { User } from "firebase/auth"
import { generateVerificationCode, sendVerificationEmail, isEmailAlreadyVerified } from "../utils/email-verification"

// Define types for social signup methods
type SignupMethod = () => Promise<User | null>

export default function SignUpScreen() {
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [mongoDbSyncing, setMongoDbSyncing] = useState(false)
  const { signUp, signInWithGoogle, signInWithFacebook } = useAuth()

  // Function to clear all form fields
  const clearFormFields = () => {
    setFullName("")
    setEmail("")
    setPassword("")
  }

  const handleSignUp = async () => {
    if (!fullName || !email || !password) {
      Alert.alert("Error", "Please fill in all fields")
      return
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters")
      return
    }

    setLoading(true)

    try {
      // Check if email is already verified
      const alreadyVerified = await isEmailAlreadyVerified(email)

      if (alreadyVerified) {
        // Show alert that email is already verified
        Alert.alert(
          "Email Already Verified",
          "This email has already been verified. Please use a different email or try logging in.",
          [
            {
              text: "Use Different Email",
              onPress: () => {
                // Clear all form fields when user chooses to use a different email
                clearFormFields()
              },
              style: "cancel",
            },
            {
              text: "Go to Login",
              onPress: () => {
                router.push("/login")
              },
              style: "default",
            },
          ],
        )
        setLoading(false)
        return
      }

      // Generate a verification code
      const verificationCode = generateVerificationCode()

      // Send verification email (pass router for navigation)
      const emailSent = await sendVerificationEmail(email, fullName, verificationCode, router)

      // Only navigate to verification screen if email was sent successfully
      if (emailSent) {
        // Navigate to verification screen
        router.push({
          pathname: "/verify-email",
          params: { email, displayName: fullName, password },
        })
      }
    } catch (error: any) {
      console.error("Error sending verification email:", error)
      Alert.alert(
        "Email Sending Failed",
        "We couldn't send a verification email. Please check your internet connection and try again.",
      )
    } finally {
      setLoading(false)
    }
  }

  const handleSocialSignUp = async (method: SignupMethod, methodName: string) => {
    try {
      setLoading(true)

      // Call the social login/signup function
      const user = await method()

      if (!user) {
        throw new Error(`${methodName} sign up failed - no user returned`)
      }

      // Store user data in AsyncStorage
      await storeUserData(user)

      // Set MongoDB syncing state to show in UI
      setMongoDbSyncing(true)

      // Navigate to home screen immediately without waiting for MongoDB
      router.replace("/(tabs)")

      // Sync with MongoDB in the background after navigation
      // Don't show warning alert unless sync actually fails
      syncUserWithMongoDB(user)
        .then((success) => {
          if (!success) {
            // We don't show the alert anymore to avoid disrupting the user experience
            console.log(`MongoDB sync failed after ${methodName} signup, but continuing silently`)
            Alert.alert("Sync Warning", "Your account data may not be fully synced. Some features might be limited.")
          }
        })
        .catch((error) => {
          console.error(`MongoDB sync error after ${methodName} signup:`, error)
          Alert.alert("Sync Error", `Failed to sync your ${methodName} account data. Please try again later.`)
        })
        .finally(() => {
          setMongoDbSyncing(false)
        })
    } catch (error) {
      console.error(`Error signing up with ${methodName}:`, error)
      Alert.alert("Sign Up Failed", `${methodName} sign up failed. Please try again.`)
      setLoading(false)
      setMongoDbSyncing(false)
    }
  }

  const handleGoogleSignUp = () => handleSocialSignUp(signInWithGoogle, "Google")
  const handleFacebookSignUp = () => handleSocialSignUp(signInWithFacebook, "Facebook")

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.keyboardAvoid}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#000" />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <Text style={styles.title}>Sign up your{"\n"}DecorMate account</Text>

            <View style={styles.socialButtons}>
              <TouchableOpacity style={styles.socialButton} onPress={handleGoogleSignUp} disabled={loading}>
                <Image source={require("../assets/images/google.png")} style={styles.socialIcon} />
                <Text style={styles.socialButtonText}>Sign up with Google</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.socialButton} onPress={handleFacebookSignUp} disabled={loading}>
                <Image source={require("../assets/images/facebook.png")} style={styles.socialIcon} />
                <Text style={styles.socialButtonText}>Sign up with Facebook</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR SIGN UP WITH EMAIL</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.form}>
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                placeholderTextColor="#000"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                editable={!loading}
              />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#000"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Password"
                  placeholderTextColor="#000"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!loading}
                />
                <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons name={showPassword ? "eye-off" : "eye"} size={24} color="#888" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.signUpButton, loading && styles.disabledButton]}
                onPress={handleSignUp}
                disabled={loading}
              >
                {loading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.signUpButtonText}>
                      {mongoDbSyncing ? "Syncing account..." : "Signing Up..."}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.signUpButtonText}>Sign Up</Text>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.termsContainer}>
              <Text style={styles.termsText}>
                By signing up, you agree to the <Text style={styles.termsLink}>Terms of Service</Text> and acknowledge
                our <Text style={styles.termsLink}>Privacy Policy</Text>.
              </Text>
            </View>

            {/* Debug button - remove in production */}
            <TouchableOpacity
              style={styles.debugButton}
              onPress={async () => {
                const userData = await AsyncStorage.getItem(USER_DATA_KEY)
                Alert.alert("AsyncStorage Data", userData || "No user data found")
              }}
            >
              <Text style={styles.debugButtonText}>Check Login Status</Text>
            </TouchableOpacity>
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
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
    lineHeight: 36,
  },
  socialButtons: {
    marginBottom: 20,
  },
  socialButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
  },
  socialIcon: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  socialButtonText: {
    fontSize: 16,
    fontWeight: "500",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#ddd",
  },
  dividerText: {
    marginHorizontal: 10,
    fontSize: 12,
    color: "#888",
    fontWeight: "500",
  },
  form: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    fontSize: 16,
    color: "#000",
  },
  passwordContainer: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginBottom: 20,
  },
  passwordInput: {
    flex: 1,
    padding: 14,
    fontSize: 16,
    color: "#000",
  },
  eyeIcon: {
    padding: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  signUpButton: {
    backgroundColor: "#151E2F",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  disabledButton: {
    backgroundColor: "#888",
  },
  signUpButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
    marginLeft: 8,
  },
  termsContainer: {
    marginTop: 20,
  },
  termsText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
  },
  termsLink: {
    color: "#151E2F",
    fontWeight: "500",
  },
  debugButton: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    alignItems: "center",
  },
  debugButtonText: {
    fontSize: 14,
    color: "#666",
  },
})
