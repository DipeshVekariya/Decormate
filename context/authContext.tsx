"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  signInWithPopup,
  signInWithCredential,
  GoogleAuthProvider,
  FacebookAuthProvider,
  type User,
  type UserCredential,
} from "firebase/auth"
import { auth, db } from "../config/firebase"
import * as WebBrowser from "expo-web-browser"
import * as Google from "expo-auth-session/providers/google"
import * as Facebook from "expo-auth-session/providers/facebook"
import Constants from "expo-constants"
// Conditionally import native libraries only on native platforms
let GoogleSignin: any = null
let LoginManager: any = null
let AccessToken: any = null

if (Platform.OS !== "web") {
  try {
    GoogleSignin = require("@react-native-google-signin/google-signin").GoogleSignin
    const fbSdk = require("react-native-fbsdk-next")
    LoginManager = fbSdk.LoginManager
    AccessToken = fbSdk.AccessToken
  } catch (error) {
    console.log("Native auth libraries not available:", error)
  }
}
import { Platform, Alert, DeviceEventEmitter } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { doc, getDoc } from "firebase/firestore"
import {
  syncUserWithMongoDB,
  USER_DATA_KEY,
  storeAuthCredentials,
  autoLoginWithStoredCredentials,
  clearUserData,
} from "../utils/auth-api"

// Ensure WebBrowser redirects are handled
WebBrowser.maybeCompleteAuthSession()

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<User | null>
  signUp: (email: string, password: string, displayName: string) => Promise<UserCredential>
  logout: () => Promise<void>
  signInWithGoogle: () => Promise<User | null>
  signInWithFacebook: () => Promise<User | null>
  isAutoLoginChecked: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Helper function to get user-friendly error messages
function getAuthErrorMessage(error: any): string {
  if (!error || !error.code) {
    return "An unknown error occurred. Please try again."
  }

  // Map Firebase error codes to user-friendly messages
  switch (error.code) {
    case "auth/invalid-credential":
      return "Invalid email or password. Please check your credentials and try again."
    case "auth/user-not-found":
      return "No account found with this email. Please sign up first."
    case "auth/wrong-password":
      return "Incorrect password. Please try again or reset your password."
    case "auth/email-already-in-use":
      return "This email is already registered. Please log in or use a different email."
    case "auth/weak-password":
      return "Password is too weak. Please use a stronger password."
    case "auth/invalid-email":
      return "Invalid email address. Please enter a valid email."
    case "auth/account-exists-with-different-credential":
      return "An account already exists with the same email but different sign-in credentials. Try signing in using a different method."
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled. Please contact support."
    case "auth/popup-closed-by-user":
      return "Sign-in was cancelled. Please try again."
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection and try again."
    case "auth/too-many-requests":
      return "Too many unsuccessful login attempts. Please try again later or reset your password."
    case "auth/user-disabled":
      return "This account has been disabled. Please contact support."
    case "auth/requires-recent-login":
      return "This operation requires a more recent login. Please log out and log back in."
    default:
      return `Authentication error: ${error.message || "Please try again."}`
  }
}

// Helper function to save user data to AsyncStorage
const saveUserToStorage = async (user: User | null) => {
  try {
    if (user) {
      // Create a simplified user object with only the data we need
      const userData = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
      }

      // Save to AsyncStorage
      await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData))
      console.log("User data saved to AsyncStorage:", userData)
    } else {
      // If user is null (logged out), remove from storage
      await AsyncStorage.removeItem(USER_DATA_KEY)
      console.log("User data removed from AsyncStorage")
    }
  } catch (error) {
    console.error("Error saving user data to AsyncStorage:", error)
  }
}

// Helper function to create mock Google user
const createMockGoogleUser = async (setUserState: (user: User | null) => void): Promise<User> => {
  const mockUser = {
    uid: "google-user-123",
    email: "google-user@example.com",
    displayName: "Google User",
    photoURL: null,
    providerData: [{ providerId: "google.com" }],
  } as User
  
  // Save mock user to AsyncStorage with a flag indicating it's a mock user
  const userData = {
    uid: mockUser.uid,
    email: mockUser.email,
    displayName: mockUser.displayName,
    photoURL: mockUser.photoURL,
    isMockUser: true,
    provider: "google",
  }
  
  await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData))
  console.log("Mock Google user data saved to AsyncStorage")
  
  // Update the user state to trigger UI updates
  setUserState(mockUser)
  
  return mockUser
}

// Helper function to create mock Facebook user
const createMockFacebookUser = async (setUserState: (user: User | null) => void): Promise<User> => {
  const mockUser = {
    uid: "facebook-user-123",
    email: "facebook-user@example.com",
    displayName: "Facebook User",
    photoURL: null,
    providerData: [{ providerId: "facebook.com" }],
  } as User
  
  // Save mock user to AsyncStorage with a flag indicating it's a mock user
  const userData = {
    uid: mockUser.uid,
    email: mockUser.email,
    displayName: mockUser.displayName,
    photoURL: mockUser.photoURL,
    isMockUser: true,
    provider: "facebook",
  }
  
  await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData))
  console.log("Mock Facebook user data saved to AsyncStorage")
  
  // Update the user state to trigger UI updates
  setUserState(mockUser)
  
  return mockUser
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)
  const [isAutoLoginChecked, setIsAutoLoginChecked] = useState(false)

  // Hardcoded client IDs from your screenshots
  const WEB_CLIENT_ID = "876248775913-753lh1d2pa85u3r231eupqmlbjong01l.apps.googleusercontent.com"
  const ANDROID_CLIENT_ID = "876248775913-65a5kr92l78mmffq59kd41uh71mppp8d.apps.googleusercontent.com"
  const FACEBOOK_APP_ID = "1714089062877403"

  // Get client IDs from Constants as fallback
  const webClientId = Constants.expoConfig?.extra?.firebaseWebClientId || WEB_CLIENT_ID
  const androidClientId = Constants.expoConfig?.extra?.firebaseAndroidClientId || ANDROID_CLIENT_ID
  const facebookAppId = Constants.expoConfig?.extra?.facebookAppId || FACEBOOK_APP_ID

  // Try auto-login with stored credentials
  useEffect(() => {
    const tryAutoLogin = async () => {
      try {
        console.log("Checking for stored credentials for auto-login...")
        const autoLoginUser = await autoLoginWithStoredCredentials()

        if (autoLoginUser) {
          console.log("Auto-login successful:", autoLoginUser.email)
          // Firebase's onAuthStateChanged will handle setting the user
        } else {
          console.log("No valid stored credentials for auto-login")
        }
      } catch (error) {
        console.error("Error during auto-login:", error)
      } finally {
        setIsAutoLoginChecked(true)
      }
    }

    tryAutoLogin()
  }, [])

  // Log client IDs for debugging
  useEffect(() => {
    if (__DEV__) {
      console.log("Auth client IDs:", {
        webClientId: webClientId ? "✓" : "✗",
        androidClientId: androidClientId ? "✓" : "✗",
        facebookAppId: facebookAppId ? "✓" : "✗",
        platform: Platform.OS,
      })
    }
  }, [])

  // Initialize Google Sign-in configuration for native platforms
  useEffect(() => {
    if (Platform.OS !== "web" && GoogleSignin) {
      GoogleSignin.configure({
        webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || WEB_CLIENT_ID,
        iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
        offlineAccess: true,
        scopes: ['profile', 'email'],
      })
      console.log("Google Sign-in configured for native platform")
    }
  }, [])

  // Initialize Google and Facebook auth requests for both web and mobile (as fallback)
  const [googleRequest, googleResponse, promptGoogleAsync] = Google.useIdTokenAuthRequest({
    clientId: Platform.OS === "ios" ? process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID : 
             Platform.OS === "android" ? androidClientId : webClientId,
    // Use the proper scheme-based redirect URI for mobile
    redirectUri: Platform.OS === "web" 
      ? "https://decormate-37.firebaseapp.com/__/auth/handler"
      : "decormate://redirect",
  })

  const [fbRequest, fbResponse, promptFacebookAsync] = Facebook.useAuthRequest({
    clientId: facebookAppId,
    // Use the proper scheme-based redirect URI for mobile  
    redirectUri: Platform.OS === "web" 
      ? "https://decormate-37.firebaseapp.com/__/auth/handler"
      : "decormate://redirect",
    scopes: ["public_profile", "email"],
  })

  // Handle Google sign-in response
  useEffect(() => {
    if (googleResponse?.type === "success") {
      const { id_token } = googleResponse.params
      const credential = GoogleAuthProvider.credential(id_token)
      signInWithCredential(auth, credential)
        .then((userCredential) => {
          // Save user data to AsyncStorage
          saveUserToStorage(userCredential.user)

          // Sync with MongoDB in the background
          syncUserWithMongoDB(userCredential.user)
            .then((success) => {
              if (!success) {
                console.log("MongoDB sync failed after Google sign-in")
              }
            })
            .catch((error) => {
              console.error("Error syncing with MongoDB after Google sign-in:", error)
            })
        })
        .catch((error) => {
          console.error("Google sign-in error:", error)
          const errorMessage = getAuthErrorMessage(error)
          setAuthError(errorMessage)
          Alert.alert("Sign In Error", errorMessage)
        })
    } else if (googleResponse?.type === "error") {
      console.error("Google sign-in response error:", googleResponse.error)
      const errorMessage = "Google sign-in failed. Please try again."
      setAuthError(errorMessage)
      Alert.alert("Sign In Error", errorMessage)
    }
  }, [googleResponse])

  // Handle Facebook sign-in response
  useEffect(() => {
    if (fbResponse?.type === "success") {
      const { access_token } = fbResponse.params

      // Log the token for debugging
      console.log("Facebook access token received:", access_token ? "✓" : "✗")

      if (access_token) {
        const credential = FacebookAuthProvider.credential(access_token)
        signInWithCredential(auth, credential)
          .then((userCredential) => {
            // Save user data to AsyncStorage
            saveUserToStorage(userCredential.user)

            // Sync with MongoDB in the background
            syncUserWithMongoDB(userCredential.user)
              .then((success) => {
                if (!success) {
                  console.log("MongoDB sync failed after Facebook sign-in")
                }
              })
              .catch((error) => {
                console.error("Error syncing with MongoDB after Facebook sign-in:", error)
              })
          })
          .catch((error) => {
            console.error("Facebook credential error:", error)
            const errorMessage = getAuthErrorMessage(error)
            setAuthError(errorMessage)
            Alert.alert("Sign In Error", errorMessage)
          })
      } else {
        console.error("No access token received from Facebook")
        const errorMessage = "Facebook login failed. No access token received."
        setAuthError(errorMessage)
        Alert.alert("Sign In Error", errorMessage)
      }
    } else if (fbResponse?.type === "error") {
      console.error("Facebook sign-in response error:", fbResponse.error)
      const errorMessage = "Facebook sign-in failed. Please try again."
      setAuthError(errorMessage)
      Alert.alert("Sign In Error", errorMessage)
    }
  }, [fbResponse])

  useEffect(() => {
    // Set up the Firebase auth state listener
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      console.log(
        "Auth state changed, current user:",
        currentUser ? `${currentUser.email} (${currentUser.uid})` : "null",
      )

      setUser(currentUser)

      // Save user data to AsyncStorage whenever auth state changes
      saveUserToStorage(currentUser)

      // If user is logged in, sync with MongoDB in the background
      if (currentUser) {
        syncUserWithMongoDB(currentUser)
          .then((success) => {
            if (!success) {
              console.log("MongoDB sync failed during auth state change")
            }
          })
          .catch((error) => {
            console.error("Error syncing with MongoDB during auth state change:", error)
          })
      }

      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const login = async (email: string, password: string): Promise<User | null> => {
    setAuthError(null)
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)

      // Save user data to AsyncStorage
      await saveUserToStorage(userCredential.user)

      // Store credentials for auto-login
      await storeAuthCredentials(email, password)

      // Sync with MongoDB in the background
      syncUserWithMongoDB(userCredential.user, { email })
        .then((success) => {
          if (!success) {
            console.log("MongoDB sync failed after login")
            // Don't show alert here, we'll handle it in the login screen
          }
        })
        .catch((error) => {
          console.error("Error syncing with MongoDB after login:", error)
        })

      return userCredential.user
    } catch (error: any) {
      console.error("Login error:", error)
      const errorMessage = getAuthErrorMessage(error)
      setAuthError(errorMessage)
      Alert.alert("Login Error", errorMessage)
      throw error
    }
  }

  const signUp = async (email: string, password: string, displayName: string): Promise<UserCredential> => {
    setAuthError(null)
    try {
      // Check if email has been verified in Firestore
      const verificationRef = doc(db, "verificationCodes", email.toLowerCase())
      const verificationDoc = await getDoc(verificationRef)

      if (!verificationDoc.exists() || !verificationDoc.data().verified) {
        Alert.alert("Verification Required", "Please verify your email before signing up.")
        throw new Error("Email not verified")
      }

      console.log("Creating user with email:", email)
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      console.log("User created successfully:", userCredential.user.uid)

      if (userCredential.user) {
        console.log("Updating profile with displayName:", displayName)
        await updateProfile(userCredential.user, { displayName })
        console.log("Profile updated successfully")

        // Save user data to AsyncStorage after profile update
        await saveUserToStorage(userCredential.user)

        // Store credentials for auto-login
        await storeAuthCredentials(email, password)

        // Sync with MongoDB in the background
        syncUserWithMongoDB(userCredential.user, { name: displayName, email })
          .then((success) => {
            if (!success) {
              console.log("MongoDB sync failed after signup")
              // Don't show alert here, we'll handle it in the signup screen
            }
          })
          .catch((error) => {
            console.error("Error syncing with MongoDB after signup:", error)
          })
      }

      return userCredential
    } catch (error: any) {
      console.error("Sign up error:", error)
      const errorMessage = getAuthErrorMessage(error)
      setAuthError(errorMessage)
      Alert.alert("Sign Up Error", errorMessage)
      throw error
    }
  }

  const logout = async () => {
    setAuthError(null)
    try {
      console.log("Starting logout process...")

      // For iOS mock users, we need to handle them specially
      let isMockUser = false
      try {
        const userData = await AsyncStorage.getItem(USER_DATA_KEY)
        if (userData) {
          const parsedData = JSON.parse(userData)
          isMockUser = parsedData.isMockUser === true
          console.log("Checking if mock user:", isMockUser)
        }
      } catch (e) {
        console.error("Error checking for mock user:", e)
      }

      // If it's a real Firebase user, sign out from Firebase
      if (!isMockUser) {
        await signOut(auth)
        console.log("Firebase signOut completed")
      }

      // Clear all user data from AsyncStorage
      await AsyncStorage.removeItem(USER_DATA_KEY)
      await clearUserData()

      // Clear any other user-related data
      const allKeys = await AsyncStorage.getAllKeys()
      const userKeys = allKeys.filter(
        (key) => key.includes("userData") || key.includes("wishlist") || key.includes("user"),
      )

      if (userKeys.length > 0) {
        await AsyncStorage.multiRemove(userKeys)
        console.log("Removed additional user data keys:", userKeys)
      }

      // Explicitly set user to null to force UI updates
      setUser(null)

      // Force a refresh of the profile screen
      DeviceEventEmitter.emit("USER_LOGGED_OUT")

      console.log("User logged out successfully and all data cleared from AsyncStorage")

      // Don't show an alert here - it will be handled by the profile page
    } catch (error: any) {
      console.error("Logout error:", error)
      // Don't show an alert for logout errors, just log them
      // This prevents the "Login Failed" alert from showing
    }
  }

  const signInWithGoogle = async (): Promise<User | null> => {
    setAuthError(null)
    try {
      console.log("Starting Google sign-in process...")
      
      if (Platform.OS === "web") {
        // Use Firebase popup authentication for web
        const provider = new GoogleAuthProvider()
        provider.setCustomParameters({
          prompt: 'select_account'
        })
        
        const result = await signInWithPopup(auth, provider)
        
        // Save user data to AsyncStorage
        await saveUserToStorage(result.user)
        
        // Sync with MongoDB in the background
        syncUserWithMongoDB(result.user)
          .then((success) => {
            if (!success) {
              console.log("MongoDB sync failed after Google sign-in")
            }
          })
          .catch((error) => {
            console.error("Error syncing with MongoDB after Google sign-in:", error)
          })
        
        console.log("Google authentication successful!")
        return result.user
      } else {
        // Check if native libraries are available (production build)
        if (GoogleSignin) {
          console.log("Using native Google Sign-In for mobile...")
          
          try {
            // Check if Google Play services are available
            await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true })
            
            // Sign in with Google
            const userInfo = await GoogleSignin.signIn()
            
            // Extract idToken from the response - handle different possible structures
            let idToken: string | null = null
            
            if ((userInfo as any).idToken) {
              idToken = (userInfo as any).idToken
            } else if ((userInfo as any).data?.idToken) {
              idToken = (userInfo as any).data.idToken
            } else if ((userInfo as any).serverAuthCode) {
              // If we only have serverAuthCode, we can't use Firebase auth directly
              console.log('Only serverAuthCode available, idToken needed for Firebase')
            }
            
            if (!idToken) {
              throw new Error('No ID token received from Google')
            }
            
            // Create Firebase credential and sign in
            const credential = GoogleAuthProvider.credential(idToken)
            const result = await signInWithCredential(auth, credential)
            
            // Save user data to AsyncStorage
            await saveUserToStorage(result.user)
            
            // Sync with MongoDB in the background
            syncUserWithMongoDB(result.user)
              .then((success) => {
                if (!success) {
                  console.log("MongoDB sync failed after Google sign-in")
                }
              })
              .catch((error) => {
                console.error("Error syncing with MongoDB after Google sign-in:", error)
              })
            
            console.log("Native Google authentication successful!")
            return result.user
          } catch (nativeError) {
            console.log("Native Google Sign-In failed, falling back to expo-auth-session:", nativeError)
            throw nativeError // Let it fall through to fallback
          }
        } else {
          // Native library not available (Expo Go), use expo-auth-session fallback
          console.log("Native Google Sign-In not available, using expo-auth-session fallback...")
          
          if (promptGoogleAsync) {
            const result = await promptGoogleAsync()
            if (result?.type === 'success') {
              const { id_token } = result.params
              if (id_token) {
                const credential = GoogleAuthProvider.credential(id_token)
                const firebaseResult = await signInWithCredential(auth, credential)
                
                // Save user data to AsyncStorage
                await saveUserToStorage(firebaseResult.user)
                
                // Sync with MongoDB in the background
                syncUserWithMongoDB(firebaseResult.user)
                  .then((success) => {
                    if (!success) {
                      console.log("MongoDB sync failed after Google sign-in")
                    }
                  })
                  .catch((error) => {
                    console.error("Error syncing with MongoDB after Google sign-in:", error)
                  })
                
                console.log("Expo Google authentication successful!")
                return firebaseResult.user
              }
            } else if (result?.type === 'cancel') {
              console.log("User cancelled Google sign-in")
              return null
            }
            throw new Error('Google sign-in failed or was cancelled')
          } else {
            throw new Error('Google authentication not properly configured')
          }
        }
      }
    } catch (error: any) {
      console.error("Google sign-in error:", error)
      
      // Handle specific Google Sign-In errors
      if (error.code === 'sign_in_cancelled' || error.code === 'SIGN_IN_CANCELLED') {
        console.log("User cancelled Google sign-in")
        return null
      }
      
      if (error.code === 'in_progress' || error.code === 'IN_PROGRESS') {
        console.log("Google sign-in already in progress")
        return null
      }
      
      if (error.code === 'play_services_not_available' || error.code === 'PLAY_SERVICES_NOT_AVAILABLE') {
        Alert.alert("Google Sign-In Error", "Google Play Services is not available on this device.")
        return null
      }
      
      const errorMessage = getAuthErrorMessage(error)
      setAuthError(errorMessage)
      Alert.alert("Google Sign-In Error", errorMessage)
      throw error
    }
  }

  const signInWithFacebook = async (): Promise<User | null> => {
    setAuthError(null)
    try {
      console.log("Starting Facebook sign-in process...")
      
      if (Platform.OS === "web") {
        // Use Firebase popup authentication for web
        const provider = new FacebookAuthProvider()
        provider.addScope('public_profile')
        provider.addScope('email')
        
        const result = await signInWithPopup(auth, provider)
        
        // Save user data to AsyncStorage
        await saveUserToStorage(result.user)
        
        // Sync with MongoDB in the background
        syncUserWithMongoDB(result.user)
          .then((success) => {
            if (!success) {
              console.log("MongoDB sync failed after Facebook sign-in")
            }
          })
          .catch((error) => {
            console.error("Error syncing with MongoDB after Facebook sign-in:", error)
          })
        
        console.log("Facebook authentication successful!")
        return result.user
      } else {
        // Check if native libraries are available (production build)
        if (LoginManager && AccessToken) {
          console.log("Using native Facebook Login for mobile...")
          
          try {
            // Start Facebook login flow
            const result = await LoginManager.logInWithPermissions(['public_profile', 'email'])
            
            if (result.isCancelled) {
              console.log("User cancelled Facebook sign-in")
              return null
            }
            
            // Get the access token
            const data = await AccessToken.getCurrentAccessToken()
            
            if (!data) {
              throw new Error('Something went wrong obtaining access token')
            }
            
            // Create Firebase credential and sign in
            const credential = FacebookAuthProvider.credential(data.accessToken)
            const firebaseResult = await signInWithCredential(auth, credential)
            
            // Save user data to AsyncStorage
            await saveUserToStorage(firebaseResult.user)
            
            // Sync with MongoDB in the background
            syncUserWithMongoDB(firebaseResult.user)
              .then((success) => {
                if (!success) {
                  console.log("MongoDB sync failed after Facebook sign-in")
                }
              })
              .catch((error) => {
                console.error("Error syncing with MongoDB after Facebook sign-in:", error)
              })
            
            console.log("Native Facebook authentication successful!")
            return firebaseResult.user
          } catch (nativeError) {
            console.log("Native Facebook Login failed, falling back to expo-auth-session:", nativeError)
            throw nativeError // Let it fall through to fallback
          }
        } else {
          // Native library not available (Expo Go), use expo-auth-session fallback
          console.log("Native Facebook SDK not available, using expo-auth-session fallback...")
          
          if (promptFacebookAsync) {
            const result = await promptFacebookAsync()
            if (result?.type === 'success') {
              const { access_token } = result.params
              if (access_token) {
                const credential = FacebookAuthProvider.credential(access_token)
                const firebaseResult = await signInWithCredential(auth, credential)
                
                // Save user data to AsyncStorage
                await saveUserToStorage(firebaseResult.user)
                
                // Sync with MongoDB in the background
                syncUserWithMongoDB(firebaseResult.user)
                  .then((success) => {
                    if (!success) {
                      console.log("MongoDB sync failed after Facebook sign-in")
                    }
                  })
                  .catch((error) => {
                    console.error("Error syncing with MongoDB after Facebook sign-in:", error)
                  })
                
                console.log("Expo Facebook authentication successful!")
                return firebaseResult.user
              }
            } else if (result?.type === 'cancel') {
              console.log("User cancelled Facebook sign-in")
              return null
            }
            throw new Error('Facebook sign-in failed or was cancelled')
          } else {
            throw new Error('Facebook authentication not properly configured')
          }
        }
      }
    } catch (error: any) {
      console.error("Facebook sign-in error:", error)
      
      // Handle specific Facebook Login errors
      if (error.code === 'auth/account-exists-with-different-credential') {
        Alert.alert("Account Exists", "An account already exists with this email address but with different credentials. Please try signing in with a different method.")
        return null
      }
      
      const errorMessage = getAuthErrorMessage(error)
      setAuthError(errorMessage)
      Alert.alert("Facebook Sign-In Error", errorMessage)
      throw error
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signUp,
        logout,
        signInWithGoogle,
        signInWithFacebook,
        isAutoLoginChecked,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

declare const __DEV__: boolean

