import { uploadToCloudinary } from "../../utils/cloudinaryUpload"
"use client"

import { useState, useEffect } from "react"
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from "react-native"
import { SIZES, SHADOWS } from "../constants/index"
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { router } from "expo-router"
import { useAuth } from "../../context/authContext"
import { useTheme } from "../../context/themeContext"
import * as ImagePicker from "expo-image-picker"
import {
  updateProfile,
  updateEmail,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth"
import { auth } from "../../config/firebase"
import axios from "axios"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { emitProfileUpdate } from "../../utils/event"

// API base URL - replace with your actual backend URL
const API_BASE_URL = "http://10.0.0.225:3000/api" // Use your local IP or deployed backend URL
const USER_DATA_KEY = "userData"

const { width } = Dimensions.get("window")

const Settings = () => {
  const { user, loading: authLoading } = useAuth()
  const navigation = useNavigation()
  const { colors, theme } = useTheme()

  // Define theme-specific colors
  const themeColor = theme === "dark" ? "#21AF85" : "#1D4E4F"

  const [displayName, setDisplayName] = useState("")
  const [email, setEmail] = useState("")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [profileImage, setProfileImage] = useState(null)
  const [imageUploading, setImageUploading] = useState(false)

  const [loading, setLoading] = useState(false)
  const [nameUpdated, setNameUpdated] = useState(false)
  const [emailUpdated, setEmailUpdated] = useState(false)
  const [passwordUpdated, setPasswordUpdated] = useState(false)
  const [imageUpdated, setImageUpdated] = useState(false)

  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [mongoUser, setMongoUser] = useState(null)
  const [imageKey, setImageKey] = useState(Date.now()) // Add a key to force image refresh

  // Fetch user data from MongoDB
  const fetchMongoUser = async () => {
    if (!user) return

    try {
      console.log(`Fetching user data from MongoDB for UID: ${user.uid}`)
      const response = await axios.get(`${API_BASE_URL}/users/${user.uid}`)
      console.log("MongoDB user data:", response.data)

      // Log the profile image URL specifically
      if (response.data.profileImageURL) {
        console.log("MongoDB profile image URL:", response.data.profileImageURL)
      }

      setMongoUser(response.data)

      // If user has a profile image in MongoDB, use that
      if (response.data.profileImageURL) {
        setProfileImage(response.data.profileImageURL)
        console.log("Setting profile image from MongoDB:", response.data.profileImageURL)
        // Force image refresh
        setImageKey(Date.now())
      }
    } catch (error) {
      console.error("Error fetching user from MongoDB:", error)
      // If user doesn't exist in MongoDB yet, create them
      if (error.response && error.response.status === 404) {
        createMongoUser()
      }
    }
  }

  // Create user in MongoDB if they don't exist
  const createMongoUser = async () => {
    if (!user) return

    try {
      const userData = {
        firebaseUID: user.uid,
        displayName: user.displayName || "",
        email: user.email || "",
        profileImageURL: user.photoURL || "",
      }

      const response = await axios.post(`${API_BASE_URL}/users`, userData)
      console.log("Created user in MongoDB:", response.data)
      setMongoUser(response.data)
    } catch (error) {
      console.error("Error creating user in MongoDB:", error)
      Alert.alert("Error", "Failed to sync user data with server")
    }
  }

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || "")
      setEmail(user.email || "")

      // Fetch user data from MongoDB first
      fetchMongoUser()
    }
  }, [user])

  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync()

      if (!permissionResult.granted) {
        Alert.alert("Permission Required", "You need to grant permission to access your photos")
        return
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUploading(true)
        const imageUri = result.assets[0].uri

        try {
          // Upload directly to Cloudinary with compression + 60s timeout
          const cloudinaryUrl = await uploadToCloudinary(imageUri)
          console.log("Setting Cloudinary profile image URL:", cloudinaryUrl)

          if (cloudinaryUrl) {
            // Store the Cloudinary URL directly
            setProfileImage(cloudinaryUrl)
            setImageKey(Date.now()) // Force image refresh
            setImageUploading(false)
            setImageUpdated(true)

            // Also update Firebase profile with the new image URL
            await updateProfile(auth.currentUser, {
              photoURL: cloudinaryUrl,
            })

            // Update AsyncStorage
            try {
              const userData = await AsyncStorage.getItem(USER_DATA_KEY)
              if (userData) {
                const parsedData = JSON.parse(userData)
                parsedData.profileImage = cloudinaryUrl
                await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(parsedData))
                console.log("Updated profile image in AsyncStorage")
              }
            } catch (storageError) {
              console.error("Error updating AsyncStorage:", storageError)
            }

            // Emit profile update event to notify other screens
            emitProfileUpdate({ profileImageURL: cloudinaryUrl });

            // Refresh MongoDB user data to confirm the update
            await fetchMongoUser()
          } else {
            throw new Error("No image URL returned from Cloudinary")
          }
        } catch (error) {
          console.error("Error uploading to Cloudinary:", error)
          Alert.alert("Error", "Failed to upload image. Please try again.")
          setImageUploading(false)
        }
      }
    } catch (error) {
      console.error("Error picking image:", error)
      Alert.alert("Error", "Failed to pick image. Please try again.")
      setImageUploading(false)
    }
  }

  const updateUserProfile = async () => {
    try {
      setLoading(true)

      // Update Firebase profile
      await updateProfile(auth.currentUser, {
        displayName: displayName,
        photoURL: profileImage,
      })

      // Update MongoDB profile
      if (user.uid) {
        try {
          await axios.put(`${API_BASE_URL}/users/${user.uid}`, {
            displayName: displayName,
            profileImageURL: profileImage,
          })
          console.log("Updated user in MongoDB")

          // Refresh MongoDB user data to confirm the update
          await fetchMongoUser()
        } catch (error) {
          console.error("Error updating MongoDB user:", error)
          // Continue even if MongoDB update fails
        }
      }

      // Update AsyncStorage data to reflect changes
      try {
        const userData = await AsyncStorage.getItem(USER_DATA_KEY)
        if (userData) {
          const parsedData = JSON.parse(userData)
          parsedData.name = displayName
          parsedData.profileImage = profileImage
          await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(parsedData))
          console.log("Updated user data in AsyncStorage")
        }
      } catch (error) {
        console.error("Error updating AsyncStorage:", error)
      }

      // Emit profile update event
      emitProfileUpdate({ 
        displayName: displayName,
        profileImageURL: profileImage 
      });

      setNameUpdated(true)
      setImageUpdated(false) // Reset after successful update
      setImageKey(Date.now()) // Force image refresh

      setTimeout(() => {
        setNameUpdated(false)
      }, 3000)

      setLoading(false)

      // Show success message
      Alert.alert("Profile Updated", "Your profile has been updated successfully.", [{ text: "OK" }])
    } catch (error) {
      console.error("Error updating profile:", error)
      Alert.alert("Error", "Failed to update profile. Please try again.")
      setLoading(false)
    }
  }

  const updateUserEmail = async () => {
    if (!currentPassword) {
      Alert.alert("Password Required", "Please enter your current password to change your email")
      return
    }

    try {
      setLoading(true)

      // Re-authenticate user before changing email
      const credential = EmailAuthProvider.credential(user.email, currentPassword)
      await reauthenticateWithCredential(auth.currentUser, credential)

      // Update email in Firebase
      await updateEmail(auth.currentUser, email)

      // Update email in MongoDB
      if (user.uid) {
        try {
          await axios.put(`${API_BASE_URL}/users/${user.uid}`, {
            email: email,
          })
          console.log("Updated email in MongoDB")

          // Refresh MongoDB user data to confirm the update
          await fetchMongoUser()
        } catch (error) {
          console.error("Error updating email in MongoDB:", error)
          // Continue even if MongoDB update fails
        }
      }

      // Update AsyncStorage data to reflect changes
      try {
        const userData = await AsyncStorage.getItem(USER_DATA_KEY)
        if (userData) {
          const parsedData = JSON.parse(userData)
          parsedData.email = email
          await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(parsedData))
          console.log("Updated email in AsyncStorage")
        }
      } catch (error) {
        console.error("Error updating AsyncStorage:", error)
      }

      setEmailUpdated(true)
      setCurrentPassword("")

      setTimeout(() => {
        setEmailUpdated(false)
      }, 3000)

      setLoading(false)

      // Show success message
      Alert.alert("Email Updated", "Your email has been updated successfully.", [{ text: "OK" }])
    } catch (error) {
      console.error("Error updating email:", error)
      let errorMessage = "Failed to update email. Please try again."

      if (error.code === "auth/wrong-password") {
        errorMessage = "Incorrect password. Please try again."
      } else if (error.code === "auth/email-already-in-use") {
        errorMessage = "This email is already in use by another account."
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Please enter a valid email address."
      } else if (error.code === "auth/requires-recent-login") {
        errorMessage = "This operation requires a recent login. Please log out and log back in."
      }

      Alert.alert("Error", errorMessage)
      setLoading(false)
    }
  }

  const updateUserPassword = async () => {
    if (!currentPassword) {
      Alert.alert("Password Required", "Please enter your current password")
      return
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Password Mismatch", "New password and confirm password do not match")
      return
    }

    if (newPassword.length < 6) {
      Alert.alert("Weak Password", "Password should be at least 6 characters long")
      return
    }

    try {
      setLoading(true)

      // Re-authenticate user before changing password
      const credential = EmailAuthProvider.credential(user.email, currentPassword)
      await reauthenticateWithCredential(auth.currentUser, credential)

      // Update password
      await updatePassword(auth.currentUser, newPassword)

      setPasswordUpdated(true)
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")

      setTimeout(() => {
        setPasswordUpdated(false)
      }, 3000)

      setLoading(false)

      // Show success message
      Alert.alert("Password Updated", "Your password has been updated successfully.", [{ text: "OK" }])
    } catch (error) {
      console.error("Error updating password:", error)
      let errorMessage = "Failed to update password. Please try again."

      if (error.code === "auth/wrong-password") {
        errorMessage = "Incorrect current password. Please try again."
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Password is too weak. Please choose a stronger password."
      } else if (error.code === "auth/requires-recent-login") {
        errorMessage = "This operation requires a recent login. Please log out and log back in."
      }

      Alert.alert("Error", errorMessage)
      setLoading(false)
    }
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.background,
    },
    loadingText: {
      marginTop: SIZES.medium,
      fontFamily: "medium",
      fontSize: SIZES.medium,
      color: themeColor,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: SIZES.medium,
      paddingTop: 50,
      paddingBottom: SIZES.medium,
      backgroundColor: themeColor,
      borderBottomLeftRadius: SIZES.medium,
      borderBottomRightRadius: SIZES.medium,
      ...SHADOWS.medium,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "rgba(255, 255, 255, 0.2)",
    },
    headerTitle: {
      fontFamily: "bold",
      fontSize: SIZES.large,
      color: "#FFFFFF",
    },
    scrollView: {
      flex: 1,
    },
    notLoggedInContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: SIZES.large,
      backgroundColor: colors.background,
    },
    notLoggedInText: {
      fontFamily: "medium",
      fontSize: SIZES.medium,
      color: colors.text,
      textAlign: "center",
      marginBottom: SIZES.large,
    },
    loginButton: {
      backgroundColor: themeColor,
      paddingVertical: SIZES.medium,
      paddingHorizontal: SIZES.large,
      borderRadius: SIZES.medium,
      width: "100%",
      alignItems: "center",
      ...SHADOWS.medium,
    },
    loginButtonText: {
      fontFamily: "bold",
      fontSize: SIZES.medium,
      color: "#FFFFFF",
    },
    profileImageSection: {
      alignItems: "center",
      marginVertical: SIZES.large,
    },
    imageContainer: {
      width: 160,
      height: 160,
      borderRadius: 80,
      backgroundColor: theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.02)",
      justifyContent: "center",
      alignItems: "center",
      ...SHADOWS.medium,
      position: "relative",
      overflow: "hidden",
      borderWidth: 3,
      borderColor: themeColor,
    },
    profileImage: {
      width: 160,
      height: 160,
      borderRadius: 80,
    },
    placeholderImage: {
      width: 160,
      height: 160,
      borderRadius: 80,
      backgroundColor: theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.02)",
      justifyContent: "center",
      alignItems: "center",
    },
    editImageButton: {
      position: "absolute",
      bottom: 10,
      right: 10,
      backgroundColor: themeColor,
      width: 44,
      height: 44,
      borderRadius: 22,
      justifyContent: "center",
      alignItems: "center",
      ...SHADOWS.medium,
    },
    saveImageButton: {
      backgroundColor: themeColor,
      paddingVertical: SIZES.small,
      paddingHorizontal: SIZES.medium,
      borderRadius: SIZES.medium,
      marginTop: SIZES.medium,
      ...SHADOWS.small,
    },
    saveImageButtonText: {
      fontFamily: "medium",
      fontSize: SIZES.small,
      color: "#FFFFFF",
    },
    debugButton: {
      backgroundColor: theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
      paddingVertical: SIZES.xSmall,
      paddingHorizontal: SIZES.small,
      borderRadius: SIZES.small,
      marginTop: SIZES.small,
    },
    debugButtonText: {
      fontFamily: "regular",
      fontSize: SIZES.xSmall,
      color: colors.text,
    },
    section: {
      backgroundColor: theme === "dark" ? "rgba(255, 255, 255, 0.05)" : colors.cardBackground,
      borderRadius: SIZES.medium,
      padding: SIZES.large,
      marginHorizontal: SIZES.medium,
      marginBottom: SIZES.medium,
      ...SHADOWS.small,
      borderWidth: 1,
      borderColor: theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
    },
    sectionTitle: {
      fontFamily: "bold",
      fontSize: SIZES.medium,
      color: themeColor,
      marginBottom: SIZES.medium,
    },
    inputContainer: {
      marginBottom: SIZES.medium,
    },
    label: {
      fontFamily: "medium",
      fontSize: SIZES.small,
      color: colors.text,
      marginBottom: SIZES.xSmall,
      opacity: 0.8,
    },
    input: {
      borderWidth: 1,
      borderColor: theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
      borderRadius: SIZES.small,
      paddingHorizontal: SIZES.medium,
      paddingVertical: SIZES.small,
      fontFamily: "regular",
      fontSize: SIZES.medium,
      color: colors.text,
      backgroundColor: theme === "dark" ? "rgba(255, 255, 255, 0.05)" : colors.cardBackground,
    },
    passwordContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
      borderRadius: SIZES.small,
      backgroundColor: theme === "dark" ? "rgba(255, 255, 255, 0.05)" : colors.cardBackground,
    },
    passwordInput: {
      flex: 1,
      paddingHorizontal: SIZES.medium,
      paddingVertical: SIZES.small,
      fontFamily: "regular",
      fontSize: SIZES.medium,
      color: colors.text,
    },
    eyeIcon: {
      paddingHorizontal: SIZES.small,
    },
    updateButton: {
      backgroundColor: themeColor,
      paddingVertical: SIZES.medium,
      borderRadius: SIZES.medium,
      alignItems: "center",
      marginTop: SIZES.medium,
      ...SHADOWS.small,
    },
    disabledButton: {
      backgroundColor: theme === "dark" ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.2)",
    },
    updateButtonText: {
      fontFamily: "bold",
      fontSize: SIZES.medium,
      color: "#FFFFFF",
    },
    successText: {
      fontFamily: "medium",
      fontSize: SIZES.small,
      color: theme === "dark" ? "#5CFF9D" : "#00A86B",
      textAlign: "center",
      marginTop: SIZES.small,
    },
    footer: {
      height: 100, // Extra space at the bottom for better scrolling
    },
  })

  if (authLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={themeColor} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    )
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.notLoggedInContainer}>
          <MaterialCommunityIcons
            name="account-lock-outline"
            size={80}
            color={themeColor}
            style={{ marginBottom: SIZES.large }}
          />
          <Text style={styles.notLoggedInText}>You need to be logged in to access settings</Text>
          <TouchableOpacity style={styles.loginButton} onPress={() => router.push("/login")}>
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.profileImageSection}>
          <View style={styles.imageContainer}>
            {imageUploading ? (
              <ActivityIndicator size="large" color={themeColor} />
            ) : profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={styles.profileImage}
                key={imageKey} // Force refresh when image changes
                onError={(e) => {
                  console.error("Image loading error:", e.nativeEvent.error)
                  console.log("Failed to load image URL:", profileImage)
                  // Fallback to placeholder on error
                  setProfileImage(null)
                }}
              />
            ) : (
              <View style={styles.placeholderImage}>
                <Ionicons
                  name="person"
                  size={80}
                  color={theme === "dark" ? "rgba(255, 255, 255, 0.3)" : "rgba(0, 0, 0, 0.2)"}
                />
              </View>
            )}
            <TouchableOpacity style={styles.editImageButton} onPress={pickImage}>
              <Feather name="camera" size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {imageUpdated && (
            <TouchableOpacity style={styles.saveImageButton} onPress={updateUserProfile} disabled={loading}>
              <Text style={styles.saveImageButtonText}>Save Profile Image</Text>
            </TouchableOpacity>
          )}

          {/* Debug button to show current image URL */}
          <TouchableOpacity
            style={styles.debugButton}
            onPress={() => {
              Alert.alert(
                "Image URL",
                `Current URL: ${profileImage || "None"}\n\nFirebase photoURL: ${user.photoURL || "None"}\n\nMongoDB URL: ${mongoUser?.profileImageURL || "None"}`,
              )
            }}
          >
            <Text style={styles.debugButtonText}>Check Image URL</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Information</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Enter your name"
              placeholderTextColor={theme === "dark" ? "rgba(255, 255, 255, 0.4)" : "rgba(0, 0, 0, 0.4)"}
            />
          </View>

          <TouchableOpacity
            style={[styles.updateButton, loading && styles.disabledButton]}
            onPress={updateUserProfile}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.updateButtonText}>Update Profile</Text>
            )}
          </TouchableOpacity>

          {nameUpdated && <Text style={styles.successText}>Profile updated successfully!</Text>}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Email Address</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              placeholderTextColor={theme === "dark" ? "rgba(255, 255, 255, 0.4)" : "rgba(0, 0, 0, 0.4)"}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Current Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Enter current password to confirm"
                placeholderTextColor={theme === "dark" ? "rgba(255, 255, 255, 0.4)" : "rgba(0, 0, 0, 0.4)"}
                secureTextEntry={!showCurrentPassword}
              />
              <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                <Ionicons
                  name={showCurrentPassword ? "eye-off" : "eye"}
                  size={24}
                  color={theme === "dark" ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.5)"}
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.updateButton, loading && styles.disabledButton]}
            onPress={updateUserEmail}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.updateButtonText}>Update Email</Text>
            )}
          </TouchableOpacity>

          {emailUpdated && <Text style={styles.successText}>Email updated successfully!</Text>}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Change Password</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Current Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Enter current password"
                placeholderTextColor={theme === "dark" ? "rgba(255, 255, 255, 0.4)" : "rgba(0, 0, 0, 0.4)"}
                secureTextEntry={!showCurrentPassword}
              />
              <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                <Ionicons
                  name={showCurrentPassword ? "eye-off" : "eye"}
                  size={24}
                  color={theme === "dark" ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.5)"}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>New Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Enter new password"
                placeholderTextColor={theme === "dark" ? "rgba(255, 255, 255, 0.4)" : "rgba(0, 0, 0, 0.4)"}
                secureTextEntry={!showNewPassword}
              />
              <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowNewPassword(!showNewPassword)}>
                <Ionicons
                  name={showNewPassword ? "eye-off" : "eye"}
                  size={24}
                  color={theme === "dark" ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.5)"}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Confirm New Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm new password"
                placeholderTextColor={theme === "dark" ? "rgba(255, 255, 255, 0.4)" : "rgba(0, 0, 0, 0.4)"}
                secureTextEntry={!showConfirmPassword}
              />
              <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Ionicons
                  name={showConfirmPassword ? "eye-off" : "eye"}
                  size={24}
                  color={theme === "dark" ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.5)"}
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.updateButton, loading && styles.disabledButton]}
            onPress={updateUserPassword}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.updateButtonText}>Update Password</Text>
            )}
          </TouchableOpacity>

          {passwordUpdated && <Text style={styles.successText}>Password updated successfully!</Text>}
        </View>

        <View style={styles.footer} />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export default Settings