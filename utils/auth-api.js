// utils/auth-api.js - Improved user creation and authentication

import AsyncStorage from "@react-native-async-storage/async-storage"
import { checkUserExists, createOrUpdateUser } from "./api"
import { auth } from "../config/firebase"
import { signInWithEmailAndPassword } from "firebase/auth"

// Keys for storing user data in AsyncStorage
export const USER_DATA_KEY = "userData"
export const AUTH_CREDENTIALS_KEY = "authCredentials"

// Store user data in AsyncStorage
export const storeUserData = async (user, additionalData = {}) => {
  if (!user) return false

  try {
    const userData = {
      uid: user.uid,
      email: user.email || additionalData.email || "",
      name: user.displayName || additionalData.name || "",
      photoURL: user.photoURL || "",
      lastLogin: new Date().toISOString(),
    }

    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData))
    console.log("User data stored in AsyncStorage:", userData)
    return true
  } catch (error) {
    console.error("Error storing user data:", error)
    return false
  }
}

// Store auth credentials for auto-login
export const storeAuthCredentials = async (email, password) => {
  if (!email || !password) return false

  try {
    const credentials = { email, password }
    await AsyncStorage.setItem(AUTH_CREDENTIALS_KEY, JSON.stringify(credentials))
    console.log("Auth credentials stored for auto-login")
    return true
  } catch (error) {
    console.error("Error storing auth credentials:", error)
    return false
  }
}

// Get stored auth credentials
export const getStoredAuthCredentials = async () => {
  try {
    const credentialsStr = await AsyncStorage.getItem(AUTH_CREDENTIALS_KEY)
    if (!credentialsStr) return null

    return JSON.parse(credentialsStr)
  } catch (error) {
    console.error("Error getting stored auth credentials:", error)
    return null
  }
}

// Auto login with stored credentials
export const autoLoginWithStoredCredentials = async () => {
  try {
    const credentials = await getStoredAuthCredentials()
    if (!credentials || !credentials.email || !credentials.password) {
      console.log("No stored credentials found for auto-login")
      return null
    }

    console.log(`Attempting auto-login for ${credentials.email}`)
    const userCredential = await signInWithEmailAndPassword(auth, credentials.email, credentials.password)

    console.log("Auto-login successful")
    return userCredential.user
  } catch (error) {
    console.error("Auto-login failed:", error)
    // Clear invalid credentials
    await AsyncStorage.removeItem(AUTH_CREDENTIALS_KEY)
    return null
  }
}

// Check if user exists in MongoDB
export const checkUserExistsInMongoDB = async (userId) => {
  if (!userId) return false

  try {
    const exists = await checkUserExists(userId)
    console.log(`User ${userId} exists in MongoDB: ${exists}`)
    return exists
  } catch (error) {
    console.error("Error checking if user exists in MongoDB:", error)
    return false
  }
}

// Sync user with MongoDB without showing errors
export const syncUserWithMongoDB = async (user, additionalData = {}) => {
  if (!user || !user.uid) {
    console.log("No user provided for MongoDB sync")
    return false
  }

  try {
    console.log(`Attempting to sync user ${user.uid} with MongoDB`)

    // First check if user already exists
    let userExists = false
    try {
      userExists = await checkUserExistsInMongoDB(user.uid)
    } catch (error) {
      console.log("Error checking if user exists, continuing anyway:", error)
    }

    // Prepare user data
    const userData = userExists
      ? {
          // Update data
          firebaseUID: user.uid,
          displayName: user.displayName || additionalData.name || "User",
          email: user.email || additionalData.email || "",
          photoURL: user.photoURL || "",
          lastLogin: new Date().toISOString(),
        }
      : {
          // Create data
          firebaseUID: user.uid,
          displayName: additionalData.name || user.displayName || "User",
          email: additionalData.email || user.email || "",
          photoURL: user.photoURL || "",
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
        }

    // Try to create or update user with improved error handling
    const response = await createOrUpdateUser(userData)

    // If we got a response, consider it a success
    if (response) {
      console.log(`User ${user.uid} synced with MongoDB successfully`)
      return true
    }

    return false
  } catch (error) {
    console.error(`Error syncing user ${user?.uid} with MongoDB:`, error)
    // Log more detailed error information
    if (error.response) {
      console.error("Response data:", error.response.data)
      console.error("Response status:", error.response.status)
    }

    // Return true anyway to prevent disrupting the user experience
    return true
  }
}

// Get stored user data from AsyncStorage
export const getStoredUserData = async () => {
  try {
    const userData = await AsyncStorage.getItem(USER_DATA_KEY)
    return userData ? JSON.parse(userData) : null
  } catch (error) {
    console.error("Error getting stored user data:", error)
    return null
  }
}

// Clear user data from AsyncStorage on logout
export const clearUserData = async () => {
  try {
    await AsyncStorage.removeItem(USER_DATA_KEY)
    await AsyncStorage.removeItem(AUTH_CREDENTIALS_KEY)
    console.log("User data and credentials cleared from AsyncStorage")
    return true
  } catch (error) {
    console.error("Error clearing user data:", error)
    return false
  }
}

