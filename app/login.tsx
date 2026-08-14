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
import { useNavigation } from "@react-navigation/native"
import { useAuth } from "../context/authContext"
import { router } from "expo-router"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { storeUserData, syncUserWithMongoDB, USER_DATA_KEY, storeAuthCredentials } from "../utils/auth-api"
import type { User } from "firebase/auth"

// Define types for social login methods
type LoginMethod = () => Promise<User | null>

export default function LoginScreen() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [mongoDbSyncing, setMongoDbSyncing] = useState(false)
  const { login, signInWithGoogle, signInWithFacebook } = useAuth()
  const navigation = useNavigation()

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter both email and password")
      return
    }

    try {
      setLoading(true)

      // Call the login function from your auth context
      const user = await login(email, password)

      if (!user) {
        throw new Error("Login failed - no user returned")
      }

      // Store user data in AsyncStorage
      await storeUserData(user, { email })

      // Store credentials for auto-login
      await storeAuthCredentials(email, password)

      // Set MongoDB syncing state to show in UI
      setMongoDbSyncing(true)

      // Navigate to home screen immediately without waiting for MongoDB
      router.replace("/(tabs)")

      // Sync with MongoDB in the background after navigation
      // Don't show warning alert unless sync actually fails
      syncUserWithMongoDB(user, { email })
        .then((success) => {
          if (!success) {
            // We don't show the alert anymore to avoid disrupting the user experience
            console.log("MongoDB sync failed, but continuing silently")
            Alert.alert("Sync Warning", "Your account data may not be fully synced. Some features might be limited.")
          }
        })
        .catch((error) => {
          console.error("MongoDB sync error:", error)
          Alert.alert("Sync Error", "Failed to sync your account data. Please try logging in again later.")
        })
        .finally(() => {
          setMongoDbSyncing(false)
        })
    } catch (error) {
      console.error("Error logging in:", error)
      Alert.alert("Login Failed", "Please check your credentials and try again")
      setLoading(false)
      setMongoDbSyncing(false)
    }
  }

  const handleSocialLogin = async (method: LoginMethod, methodName: string) => {
    try {
      setLoading(true)

      // Call the appropriate social login function
      const user = await method()

      if (!user) {
        throw new Error(`${methodName} login failed - no user returned`)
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
            console.log(`MongoDB sync failed after ${methodName} login, but continuing silently`)
            Alert.alert("Sync Warning", "Your account data may not be fully synced. Some features might be limited.")
          }
        })
        .catch((error) => {
          console.error(`MongoDB sync error after ${methodName} login:`, error)
          Alert.alert("Sync Error", `Failed to sync your ${methodName} account data. Please try again later.`)
        })
        .finally(() => {
          setMongoDbSyncing(false)
        })
    } catch (error) {
      console.error(`Error logging in with ${methodName}:`, error)
      Alert.alert("Login Failed", `${methodName} login failed. Please try again.`)
      setLoading(false)
      setMongoDbSyncing(false)
    }
  }

  const handleGoogleLogin = () => handleSocialLogin(signInWithGoogle, "Google")
  const handleFacebookLogin = () => handleSocialLogin(signInWithFacebook, "Facebook")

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
            <Text style={styles.title}>Login to DecorMate</Text>

            <View style={styles.socialButtons}>
              <TouchableOpacity style={styles.socialButton} onPress={handleGoogleLogin} disabled={loading}>
                <Image source={require("../assets/images/google.png")} style={styles.socialIcon} />
                <Text style={styles.socialButtonText}>Login with Google</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.socialButton} onPress={handleFacebookLogin} disabled={loading}>
                <Image source={require("../assets/images/facebook.png")} style={styles.socialIcon} />
                <Text style={styles.socialButtonText}>Login with Facebook</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR LOGIN WITH EMAIL</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.form}>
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
                style={[styles.loginButton, loading && styles.disabledButton]}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.loginButtonText}>
                      {mongoDbSyncing ? "Syncing account..." : "Logging in..."}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.loginButtonText}>Login</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={styles.forgotPasswordContainer}>
                <Text style={styles.forgotPasswordText}>Forgot your password?</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.termsContainer}>
              <Text style={styles.termsText}>
                By logging in, you accept our <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
                <Text style={styles.termsLink}>Privacy Policy</Text>.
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
  loginButton: {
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
  loginButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
    marginLeft: 8,
  },
  forgotPasswordContainer: {
    alignItems: "center",
    marginTop: 16,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: "#151E2F",
    fontWeight: "500",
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
