"use client"

import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
  Dimensions,
  StatusBar,
  Animated,
  Easing,
  Modal,
  Linking,
  AppState,
} from "react-native"
import { useState, useEffect, useCallback, useRef } from "react"
import { SIZES, SHADOWS } from "../constants/index"
import { Ionicons, MaterialIcons, FontAwesome5, MaterialCommunityIcons, AntDesign } from "@expo/vector-icons"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useNavigation, useFocusEffect } from "@react-navigation/native"
import { router } from "expo-router"
import { useAuth } from "../../context/authContext"
import { useTheme } from "../../context/themeContext"
import ThemeToggle from "../components/ThemeToggle"
import axios from "axios"
import { LinearGradient } from "expo-linear-gradient"
import { PROFILE_UPDATED_EVENT } from "../../utils/event"
import { DeviceEventEmitter } from "react-native"
import { getWishlist } from "../../utils/api"

import DevelopmentPopup from "../components/home/DevelopmentPopup"

// API base URL - replace with your actual backend URL
// Using LAN IP for mobile device access
const API_BASE_URL = "http://10.0.0.28:3000/api/" // Use your local IP or deployed backend URL

// Define the key for storing user data - must match what's used in login.tsx
const USER_DATA_KEY = "userData"

// Cache key for wishlist count - same as in home.tsx
const WISHLIST_COUNT_CACHE = "wishlist_count_cache"

// Event name for wishlist updates - same as in home.tsx
const WISHLIST_UPDATED_EVENT = "WISHLIST_UPDATED"

const { width, height } = Dimensions.get("window")

// Help center FAQs with detailed answers
const FAQS = [
  {
    id: "1",
    question: "How do I add items to my wishlist?",
    answer:
      "To add items to your wishlist, browse through our product catalog and look for the heart icon on any product card. Tap the heart icon to add the item to your wishlist. The heart will turn solid to indicate the item has been added. You can view all your saved items by tapping on 'My Wishlist' in your profile menu. From there, you can also remove items by tapping the heart icon again.",
  },
  {
    id: "2",
    question: "How do I change my profile picture?",
    answer:
      "To change your profile picture, go to Settings > Edit Profile from your profile page. Tap on your current profile image to open the image picker. You can choose to take a new photo with your camera or select an existing image from your gallery. Once selected, your new profile picture will be uploaded and displayed across the app.",
  },
  {
    id: "3",
    question: "How does the AR feature work?",
    answer:
      "Our AR (Augmented Reality) feature lets you visualize furniture in your space before purchasing. When viewing a product, tap the 'Try with AR' button. Point your camera at a flat surface in your room where you'd like to place the item. The app will detect the surface and place a 3D model of the product there. You can move, rotate, and resize the item to see exactly how it would look in your space. This feature requires a compatible device with AR capabilities.",
  },
  {
    id: "4",
    question: "What is the AI recommendation system?",
    answer:
      "Our AI recommendation system analyzes your browsing history, wishlist items, and previous purchases to suggest products that match your style preferences. The more you interact with the app, the more personalized your recommendations become. You can find AI recommendations on the home screen and in the 'For You' section. You can also get specific recommendations by using the AI chatbot feature, where you can describe what you're looking for and receive tailored suggestions.",
  },
  {
    id: "5",
    question: "How do I reset my password?",
    answer:
      "To reset your password, go to the login screen and tap 'Forgot Password' below the login button. Enter the email address associated with your account and tap 'Send Reset Link'. You'll receive an email with instructions to reset your password. Follow the link in the email to create a new password. For security reasons, the reset link expires after 24 hours. If you don't receive the email, check your spam folder or request another reset link.",
  },
  {
    id: "6",
    question: "How do I contact customer support?",
    answer:
      "You can contact our customer support team in several ways: 1) Tap on 'Contact Support' in your profile menu to send an email directly to our support team. 2) Use the in-app chat feature by tapping the chat icon in the bottom navigation bar. 3) Call our support line at 1-800-DECOR-MATE during business hours (9am-5pm EST, Monday-Friday). Our support team typically responds to emails within 24 hours and chat messages within 2 hours during business hours.",
  },
]

// Animated Button Component
const AnimatedButton = ({ style, onPress, children, activeOpacity = 0.7 }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      friction: 5,
      tension: 100,
      useNativeDriver: true,
    }).start()
  }

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 100,
      useNativeDriver: true,
    }).start()
  }

  return (
    <TouchableOpacity
      activeOpacity={activeOpacity}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View style={[style, { transform: [{ scale: scaleAnim }] }]}>{children}</Animated.View>
    </TouchableOpacity>
  )
}


// Animated Profile Image Container
const AnimatedProfileImage = ({ style, imageUrl, defaultImage, onError, imageKey, colors }) => {
  const borderAnim = useRef(new Animated.Value(0)).current
  const rotateAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // Pulsing border animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(borderAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(borderAnim, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ]),
    ).start()

    // Subtle rotation animation for gradient
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 10000,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    ).start()
  }, [])

  const borderWidth = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 3.5],
  })

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  })

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [colors.primary, colors.primary + "CC", colors.primary],
  })

  return (
    <Animated.View
      style={[
        style,
        {
          borderWidth: borderWidth,
          borderColor: borderColor,
          padding: 0,
        },
      ]}
    >
      <Animated.View
        style={{
          position: "absolute",
          top: -3,
          left: -3,
          right: -3,
          bottom: -3,
          borderRadius: 38,
          transform: [{ rotate }],
          opacity: 0.6,
          overflow: "hidden",
        }}
      >
        <LinearGradient
          colors={[colors.primary, "#fff", colors.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: "100%", height: "100%" }}
        />
      </Animated.View>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={{ width: 90, height: 90, borderRadius: 45 }}
          key={imageKey}
          defaultSource={defaultImage}
          onError={onError}
        />
      ) : (
        <Image source={defaultImage} style={{ width: 66, height: 66, borderRadius: 33 }} />
      )}
    </Animated.View>
  )
}

// Animated Feature Item
const AnimatedFeatureItem = ({ style, icon, text, colors }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current
  const shadowAnim = useRef(new Animated.Value(0)).current

  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1.05,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shadowAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: false,
      }),
    ]).start()
  }

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shadowAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }),
    ]).start()
  }

  const elevation = shadowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 6],
  })

  return (
    <TouchableOpacity activeOpacity={0.8} onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <Animated.View
        style={[
          style,
          {
            transform: [{ scale: scaleAnim }],
            elevation: elevation,
            shadowColor: colors.text,
            shadowOffset: { width: 0, height: elevation },
            shadowOpacity: shadowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.3] }),
            shadowRadius: shadowAnim.interpolate({ inputRange: [0, 1], outputRange: [2, 4] }),
          },
        ]}
      >
        {icon}
        <Text style={{ fontFamily: "medium", fontSize: SIZES.small, color: colors.text, textAlign: "center" }}>
          {text}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  )
}

// Animated Menu Item
const AnimatedMenuItem = ({ style, icon, text, chevron, onPress, colors, isLast = false }) => {
  const bgAnim = useRef(new Animated.Value(0)).current

  const handlePressIn = () => {
    Animated.timing(bgAnim, {
      toValue: 1,
      duration: 150,
      useNativeDriver: false,
    }).start()
  }

  const handlePressOut = () => {
    Animated.timing(bgAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start()
  }

  const backgroundColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.cardBackground, `${colors.primary}15`],
  })

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <Animated.View
        style={[
          style,
          {
            backgroundColor: backgroundColor,
            borderBottomWidth: isLast ? 0 : 1,
          },
        ]}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: `${colors.primary}15`,
            justifyContent: "center",
            alignItems: "center",
            marginRight: SIZES.medium,
          }}
        >
          {icon}
        </View>
        <Text
          style={{
            fontFamily: "medium",
            fontSize: SIZES.medium,
            color: colors.text,
            flex: 1,
          }}
        >
          {text}
        </Text>
        {chevron}
      </Animated.View>
    </TouchableOpacity>
  )
}

// Collapsible FAQ Item Component
const CollapsibleFAQItem = ({ item, colors }) => {
  const [expanded, setExpanded] = useState(false)
  const animatedHeight = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(animatedHeight, {
      toValue: expanded ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start()
  }, [expanded])

  return (
    <View
      style={{
        marginBottom: 16,
        borderRadius: 12,
        backgroundColor: colors.cardBackground,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: `${colors.primary}20`,
      }}
    >
      <TouchableOpacity
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          padding: 16,
          backgroundColor: `${colors.primary}15`,
        }}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <Text
          style={{
            fontFamily: "medium",
            fontSize: 16,
            color: colors.text,
            flex: 1,
            paddingRight: 10,
          }}
        >
          {item.question}
        </Text>
        <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={20} color={colors.primary} />
      </TouchableOpacity>

      <Animated.View
        style={{
          maxHeight: animatedHeight.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 500],
          }),
          overflow: "hidden",
        }}
      >
        <View style={{ padding: 16 }}>
          <Text
            style={{
              fontFamily: "regular",
              fontSize: 14,
              lineHeight: 20,
              color: colors.text,
            }}
          >
            {item.answer}
          </Text>
        </View>
      </Animated.View>
    </View>
  )
}

// Achievement Badge Component
const AchievementBadge = ({ icon, title, description, progress, colors }) => {
  return (
    <View
      style={{
        backgroundColor: colors.cardBackground,
        borderRadius: 12,
        padding: 16,
        marginBottom: 10,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: `${colors.primary}20`,
      }}
    >
      <View
        style={{
          width: 50,
          height: 50,
          borderRadius: 25,
          backgroundColor: `${colors.primary}20`,
          justifyContent: "center",
          alignItems: "center",
          marginRight: 12,
        }}
      >
        {icon}
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "bold",
            fontSize: 16,
            color: colors.text,
            marginBottom: 4,
          }}
        >
          {title}
        </Text>
        <Text
          style={{
            fontFamily: "regular",
            fontSize: 12,
            color: colors.gray,
            marginBottom: 8,
          }}
        >
          {description}
        </Text>
        <View
          style={{
            height: 6,
            backgroundColor: `${colors.primary}30`,
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              height: "100%",
              width: `${progress}%`,
              backgroundColor: colors.primary,
              borderRadius: 3,
            }}
          />
        </View>
      </View>
    </View>
  )
}

// Achievement Tag Component
const AchievementTag = ({ title, colors }) => {
  return (
    <View
      style={{
        backgroundColor: `${colors.primary}20`,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        marginLeft: 8,
        borderWidth: 1,
        borderColor: colors.primary,
      }}
    >
      <Text
        style={{
          fontFamily: "medium",
          fontSize: 10,
          color: colors.primary,
        }}
      >
        {title}
      </Text>
    </View>
  )
}

// Feature Button Component for AR and AI
const FeatureButton = ({ icon, label, value, onPress, colors }) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.cardBackground,
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: `${colors.primary}20`,
      }}
    >
      <View
        style={{
          width: 50,
          height: 50,
          borderRadius: 25,
          backgroundColor: `${colors.primary}15`,
          justifyContent: "center",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        {icon}
      </View>
      <Text
        style={{
          fontFamily: "bold",
          fontSize: SIZES.large,
          color: colors.primary,
          marginBottom: 2,
        }}
      >
        {value}
      </Text>
      <Text
        style={{
          fontFamily: "medium",
          fontSize: SIZES.small,
          color: colors.gray,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  )
}

const Profile = () => {
  const [loading, setLoading] = useState(true)
  const [mongoUser, setMongoUser] = useState(null)
  const navigation = useNavigation()
  const { user, logout } = useAuth()
  const { colors: themeColors, theme } = useTheme()
  const [imageKey, setImageKey] = useState(Date.now()) // Add a key to force image refresh
  const [profileImage, setProfileImage] = useState(null)
  const [helpCenterVisible, setHelpCenterVisible] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [developmentPopupVisible, setDevelopmentPopupVisible] = useState(false)
  const [developmentFeature, setDevelopmentFeature] = useState("")
  // User stats
  const [wishlistCount, setWishlistCount] = useState(0)
  const [arUsageCount, setArUsageCount] = useState(0)
  const [aiRecommendationsCount, setAiRecommendationsCount] = useState(0)

  // Achievement stats
  const [wishlistProgress, setWishlistProgress] = useState(0)
  const [aiRecommendationsProgress, setAiRecommendationsProgress] = useState(0)
  const [arExplorerProgress, setArExplorerProgress] = useState(0)

  // Achievement tags
  const [userTags, setUserTags] = useState([])

  // Override colors for dark theme to use green
  const colors = {
    ...themeColors,
    primary: theme === "dark" ? "#21AF85" : "#1D4E4F",
    text: theme === "dark" ? "#FFFFFF" : themeColors.text,
    lightWhite: "#FFFFFF",
  }

  // Update wishlist achievements based on count
  const updateWishlistAchievements = (count) => {
     // Calculate wishlist achievement progress (target: 5 items)
  const progress = Math.min(100, (count / 5) * 100)
  setWishlistProgress(progress)

    // Set user tags based on wishlist count
    const newTags = []

    // First achievement: Wishlist Enthusiast (5+ items)
    if (count >= 5) {
      newTags.push("Wishlist Enthusiast")
    }

    setUserTags(newTags)
  }

  // Direct API call to fetch wishlist count - same method as home page
  const fetchWishlistCountDirect = useCallback(async () => {
    if (!user) {
      setWishlistCount(0)
      return
    }

    try {
      // Use the imported API utility to get wishlist
      const items = await getWishlist(user.uid)
      const count = items.length || 0

      // Update state with count
      setWishlistCount(count)
      updateWishlistAchievements(count)

      // Cache the count
      await AsyncStorage.setItem(
        `${WISHLIST_COUNT_CACHE}_${user.uid}`,
        JSON.stringify({ count, timestamp: Date.now() }),
      )
    } catch (error) {
      console.error("Error fetching wishlist count directly:", error)

      // Try to use cached count as fallback
      try {
        const cachedCountStr = await AsyncStorage.getItem(`${WISHLIST_COUNT_CACHE}_${user.uid}`)
        if (cachedCountStr) {
          const { count } = JSON.parse(cachedCountStr)
          setWishlistCount(count)
          updateWishlistAchievements(count)
        }
      } catch (cacheError) {
        // If all fails, set to 0
        setWishlistCount(0)
        updateWishlistAchievements(0)
      }
    }
  }, [user])

  // Fetch user stats from MongoDB
  const fetchUserStats = async () => {
    if (!user) return

    try {
      // Fetch user stats from MongoDB
      const response = await axios.get(`${API_BASE_URL}/users/${user.uid}/stats`)
      const stats = response.data || {}

      // Set AR usage count
      setArUsageCount(stats.arUsageCount || 0)

      // Set AI recommendations count
      setAiRecommendationsCount(stats.aiRecommendationsCount || 0)

      // Calculate achievement progress
      setAiRecommendationsProgress(Math.min(100, ((stats.aiRecommendationsCount || 0) / 10) * 100))
      setArExplorerProgress(Math.min(100, ((stats.arUsageCount || 0) / 10) * 100))
    } catch (error) {
      console.error("Error fetching user stats:", error)
      // Set default values if fetch fails
      setArUsageCount(0)
      setAiRecommendationsCount(0)
    }
  }

  // Fetch user data from MongoDB
  const fetchMongoUser = async () => {
    if (!user) return

    try {
      // First check AsyncStorage for user data with profileImage
      const userDataStr = await AsyncStorage.getItem(USER_DATA_KEY)
      if (userDataStr) {
        const userData = JSON.parse(userDataStr)
        console.log("User data from AsyncStorage:", userData)

        // If profileImage exists in AsyncStorage, use it
        if (userData.profileImage) {
          console.log("Setting profile image from AsyncStorage:", userData.profileImage)
          setProfileImage(userData.profileImage)
          setImageKey(Date.now()) // Force image refresh
        }
      }

      // Then try to get the user from MongoDB
      console.log(`Fetching user with UID: ${user.uid}`)
      const response = await axios.get(`${API_BASE_URL}/users/${user.uid}`)
      console.log("MongoDB user data:", response.data)

      // Update the mongoUser state
      setMongoUser(response.data)

      // Update profile image if available from MongoDB
      if (response.data.profileImageURL) {
        console.log("Setting profile image from MongoDB:", response.data.profileImageURL)
        setProfileImage(response.data.profileImageURL) // Set the profileImage state directly

        // Also update AsyncStorage with this image URL
        try {
          const existingDataStr = await AsyncStorage.getItem(USER_DATA_KEY)
          if (existingDataStr) {
            const existingData = JSON.parse(existingDataStr)
            await AsyncStorage.setItem(
              USER_DATA_KEY,
              JSON.stringify({
                ...existingData,
                profileImage: response.data.profileImageURL,
              }),
            )
          }
        } catch (err) {
          console.error("Error updating AsyncStorage with profile image:", err)
        }

        // Force image refresh with a new key
        setImageKey(Date.now())
      }

      // Fetch wishlist count and user stats
      await fetchWishlistCountDirect()
      await fetchUserStats()
    } catch (error) {
      console.error("Error fetching user from MongoDB:", error)

      // If the error is 404 (user not found), create the user in MongoDB
      if (error.response && error.response.status === 404) {
        console.log("User not found in MongoDB, creating new user...")
        try {
          // Get profile image from AsyncStorage if available
          let profileImageURL = null
          const userDataStr = await AsyncStorage.getItem(USER_DATA_KEY)
          if (userDataStr) {
            const userData = JSON.parse(userDataStr)
            profileImageURL = userData.profileImage || null
          }

          // Create a new user in MongoDB using Firebase user data
          const userData = {
            firebaseUID: user.uid,
            displayName: user.displayName || "New User",
            email: user.email || "",
            profileImageURL: profileImageURL || user.photoURL || "",
          }

          // Add /users to the endpoint
          const createResponse = await axios.post(`${API_BASE_URL}/users`, userData)
          console.log("Created new user in MongoDB:", createResponse.data)
          setMongoUser(createResponse.data)

          // Fetch wishlist count after creating user
          await fetchWishlistCountDirect()
        } catch (createError) {
          console.error("Error creating user in MongoDB:", createError)
        }
      }
    }
  }

  // Add a function to load user data from AsyncStorage at component initialization
  const loadUserDataFromStorage = async () => {
    try {
      const userDataStr = await AsyncStorage.getItem(USER_DATA_KEY)
      if (userDataStr) {
        const userData = JSON.parse(userDataStr)
        console.log("Loading user data from AsyncStorage:", userData)

        if (userData.profileImage) {
          console.log("Setting profile image from AsyncStorage on load:", userData.profileImage)
          setProfileImage(userData.profileImage)
          setImageKey(Date.now()) // Force image refresh
        }
      }
    } catch (error) {
      console.error("Error loading user data from AsyncStorage:", error)
    }
  }

  // Add AppState tracking to refresh wishlist count when app comes to foreground
  const [appState, setAppState] = useState(AppState.currentState)

  // Load user data on initial mount
  useEffect(() => {
    // Check if user is logged in
    const checkLoginStatus = async () => {
      try {
        setLoading(true)

        // Log all keys in AsyncStorage for debugging
        const allKeys = await AsyncStorage.getAllKeys()
        console.log("All AsyncStorage keys:", allKeys)

        // If user is not logged in, aggressively clear all user data
        if (!user) {
          console.log("No user logged in, clearing all user data")
          setMongoUser(null)
          setProfileImage(null)
          setWishlistCount(0)
          setArUsageCount(0)
          setAiRecommendationsCount(0)

          // Clear any user-related data from AsyncStorage
          const userDataKeys = allKeys.filter(
            (key) => key.includes("userData") || key.includes("wishlist") || key.includes(USER_DATA_KEY),
          )

          if (userDataKeys.length > 0) {
            await AsyncStorage.multiRemove(userDataKeys)
            console.log("Cleared user data keys:", userDataKeys)
          }
        } else {
          // Load user data from AsyncStorage first
          await loadUserDataFromStorage()

          // If user is logged in, fetch MongoDB data
          await fetchMongoUser()
        }
      } catch (error) {
        console.error("Error checking login status:", error)
      } finally {
        setLoading(false)
      }
    }

    checkLoginStatus()
  }, [user])

  // Call fetchWishlistCountDirect directly when component mounts or user changes
  useEffect(() => {
    if (user) {
      fetchWishlistCountDirect()
    }
  }, [user, fetchWishlistCountDirect])

  // Listen for profile update events
  useEffect(() => {
    const handleProfileUpdated = (data) => {
      console.log("Profile update event received:", data)

      // Update local state with the new data
      if (data.profileImageURL) {
        console.log("Setting profile image from event:", data.profileImageURL)
        setProfileImage(data.profileImageURL) // Set the profileImage state directly
        setImageKey(Date.now()) // Force image refresh
      }

      // Refresh user data from MongoDB
      fetchMongoUser()
    }

    // Add event listener
    const subscription = DeviceEventEmitter.addListener(PROFILE_UPDATED_EVENT, handleProfileUpdated)

    // Clean up event listener
    return () => {
      subscription.remove()
    }
  }, [user])

  // Add this effect to listen for wishlist updates
  useEffect(() => {
    // Create a function to handle the wishlist updated event
    const handleWishlistUpdated = () => {
      // Invalidate cache
      if (user) {
        AsyncStorage.removeItem(`${WISHLIST_COUNT_CACHE}_${user.uid}`)
          .then(() => fetchWishlistCountDirect())
          .catch(() => {
            /* Silently handle errors */
          })
      }
    }

    // Add event listener using DeviceEventEmitter
    DeviceEventEmitter.addListener(WISHLIST_UPDATED_EVENT, handleWishlistUpdated)

    // Clean up event listener
    return () => {
      DeviceEventEmitter.removeAllListeners(WISHLIST_UPDATED_EVENT)
    }
  }, [fetchWishlistCountDirect, user])

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (appState.match(/inactive|background/) && nextAppState === "active") {
        fetchWishlistCountDirect()
      }
      setAppState(nextAppState)
    })

    return () => {
      subscription.remove()
    }
  }, [appState, fetchWishlistCountDirect])

  // Refresh data when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      console.log("Profile screen focused - refreshing data")
      if (user) {
        fetchMongoUser()
      }
      return () => {
        // Cleanup function when screen loses focus (optional)
      }
    }, [user]),
  )

  // Add a listener for the logout event in the profile component
  // Add this useEffect after your other event listeners:

  useEffect(() => {
    // Create a function to handle the user logged out event
    const handleUserLoggedOut = () => {
      console.log("USER_LOGGED_OUT event received, refreshing profile")

      // Force clear all user-related state
      setMongoUser(null)
      setProfileImage(null)
      setWishlistCount(0)
      setArUsageCount(0)
      setAiRecommendationsCount(0)

      // Force a complete refresh of the component
      setLoading(true)

      // Clear any cached data
      AsyncStorage.getAllKeys()
        .then((keys) => {
          const userDataKeys = keys.filter(
            (key) => key.includes("userData") || key.includes("wishlist") || key.includes(USER_DATA_KEY),
          )
          return AsyncStorage.multiRemove(userDataKeys)
        })
        .catch((err) => console.error("Error clearing cached data:", err))
        .finally(() => {
          // Small delay to ensure Firebase auth state has updated
          setTimeout(() => {
            setLoading(false)
          }, 500)
        })
    }

    // Add event listener using DeviceEventEmitter
    const subscription = DeviceEventEmitter.addListener("USER_LOGGED_OUT", handleUserLoggedOut)

    // Clean up event listener
    return () => {
      subscription.remove()
    }
  }, [])

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        onPress: async () => {
          try {
            await logout() // Use the logout function from auth context
            Alert.alert("Success", "You have been logged out successfully")
          } catch (error) {
            console.error("Error logging out:", error)
            Alert.alert("Error", "Failed to logout. Please try again.")
          }
        },
      },
    ])
  }

  const navigateToWishlist = () => {
    router.push("/screens/Wishlist")
  }

  const navigateToLogin = () => {
    router.push("/login")
  }

  const navigateToAR = () => {
    setDevelopmentFeature("AR")
    setDevelopmentPopupVisible(true)
  }

  // Replace the navigateToAI function with this implementation
  const navigateToAI = () => {
    setDevelopmentFeature("AI Suggestions")
    setDevelopmentPopupVisible(true)
  }

  const navigateToSettings = () => {
    router.push("/screens/Settings")
  }

  // Add a refresh function that can be called manually
  const handleRefresh = async () => {
    setLoading(true)
    try {
      await fetchMongoUser()
    } catch (error) {
      console.error("Error refreshing profile:", error)
    } finally {
      setLoading(false)
    }
  }

  // Contact support via email
  const contactSupport = () => {
    Linking.openURL(
      "mailto:manager.decormate@gmail.com?subject=Support%20Request&body=Hello%20DecorMate%20Support%2C%0A%0AI%20need%20assistance%20with%3A%0A%0A",
    )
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
        fontFamily: "medium",
        fontSize: SIZES.medium,
        color: colors.primary,
      },
      header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: SIZES.large,
        paddingTop: SIZES.medium,
        paddingBottom: SIZES.small,
        backgroundColor: colors.primary,
      },
      headerTitle: {
        fontFamily: "bold",
        fontSize: SIZES.large,
        color: colors.lightWhite,
      },
      refreshButton: {
        width: 40,
        height: 40,
        justifyContent: "center",
        alignItems: "center",
      },
      // Not logged in styles
      notLoggedInContainer: {
        flex: 1,
        backgroundColor: colors.background,
      },
      notLoggedInHeader: {
        height: 120, // Reduced header height
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: SIZES.large,
        backgroundColor: colors.primary,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        ...SHADOWS.medium,
      },
      notLoggedInContent: {
        flex: 1,
        paddingHorizontal: SIZES.large,
        paddingTop: SIZES.large,
      },
      profileCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.cardBackground,
        borderRadius: SIZES.medium,
        padding: SIZES.medium,
        marginTop: SIZES.medium,
        marginBottom: SIZES.large,
        ...SHADOWS.small,
      },
      placeholderImageContainer: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: colors.lightWhite,
        justifyContent: "center",
        alignItems: "center",
        marginRight: SIZES.medium,
        borderWidth: 2,
        borderColor: colors.primary,
        ...SHADOWS.small,
        overflow: "hidden",
      },
      placeholderImage: {
        width: 66,
        height: 66,
        borderRadius: 33,
      },
      profileCardContent: {
        flex: 1,
      },
      notLoggedInText: {
        fontFamily: "bold",
        fontSize: SIZES.large,
        color: colors.text,
        marginBottom: SIZES.xSmall,
      },
      notLoggedInSubText: {
        fontFamily: "regular",
        fontSize: SIZES.small,
        color: colors.gray,
        marginBottom: SIZES.medium,
      },
      buttonContainer: {
        marginTop: SIZES.small,
      },
      loginButton: {
        backgroundColor: colors.primary,
        paddingVertical: SIZES.small,
        paddingHorizontal: SIZES.medium,
        borderRadius: SIZES.small,
        alignItems: "center",
        marginBottom: SIZES.small,
        ...SHADOWS.small,
      },
      loginButtonText: {
        fontFamily: "bold",
        fontSize: SIZES.medium,
        color: colors.lightWhite,
      },
      registerButton: {
        backgroundColor: colors.background,
        paddingVertical: SIZES.small,
        paddingHorizontal: SIZES.medium,
        borderRadius: SIZES.small,
        alignItems: "center",
        borderWidth: 1,
        borderColor: colors.primary,
      },
      registerButtonText: {
        fontFamily: "bold",
        fontSize: SIZES.medium,
        color: colors.primary,
      },
      featureContainer: {
        marginTop: SIZES.large,
      },
      featureTitle: {
        fontFamily: "bold",
        fontSize: SIZES.medium,
        color: colors.text,
        marginBottom: SIZES.small,
      },
      featureGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
      },
      featureItem: {
        alignItems: "center",
        justifyContent: "center",
        width: "30%",
        padding: SIZES.small,
        marginBottom: SIZES.medium,
        borderRadius: SIZES.small,
        backgroundColor: colors.cardBackground,
        ...SHADOWS.small,
      },
      featureIcon: {
        marginBottom: SIZES.xSmall,
      },
      featureText: {
        fontFamily: "medium",
        fontSize: SIZES.small,
        color: colors.text,
        textAlign: "center",
      },
      // Logged in styles
      profileHeader: {
        height: 100, // Taller header
        paddingTop: 20, // Add padding to move content down
        backgroundColor: colors.primary,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        ...SHADOWS.small,
      },
      profileHeaderContent: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: SIZES.large,
        paddingVertical: SIZES.medium,
      },
      mainContent: {
        paddingHorizontal: SIZES.medium,
        paddingTop: SIZES.medium,
      },
      profileSection: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: SIZES.large,
        paddingHorizontal: SIZES.medium,
        backgroundColor: colors.cardBackground,
        borderRadius: SIZES.medium,
        marginBottom: SIZES.medium,
        ...SHADOWS.medium,
        borderWidth: 1,
        borderColor: `${colors.primary}20`,
      },
      profileImageContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: colors.background,
        justifyContent: "center",
        alignItems: "center",
        marginRight: SIZES.medium,
        borderWidth: 2,
        borderColor: colors.primary,
        ...SHADOWS.small,
        overflow: "hidden",
      },
      profileImage: {
        width: 66,
        height: 66,
        borderRadius: 33,
      },
      profileInfo: {
        flex: 1,
      },
      userName: {
        fontFamily: "bold",
        fontSize: SIZES.xLarge,
        color: colors.text,
        marginBottom: SIZES.xSmall,
      },
      userNameContainer: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
      },
      userEmail: {
        fontFamily: "regular",
        fontSize: SIZES.small,
        color: colors.gray,
      },
      statsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        backgroundColor: colors.cardBackground,
        borderRadius: SIZES.medium,
        padding: SIZES.medium,
        marginBottom: SIZES.medium,
        ...SHADOWS.small,
      },
      featureButtonsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 10,
        marginBottom: SIZES.medium,
      },
      statItem: {
        alignItems: "center",
        flex: 1,
      },
      statValue: {
        fontFamily: "bold",
        fontSize: SIZES.large,
        color: colors.primary,
      },
      statLabel: {
        fontFamily: "regular",
        fontSize: SIZES.small,
        color: colors.gray,
      },
      sectionTitle: {
        fontFamily: "bold",
        fontSize: SIZES.medium,
        color: colors.text,
        marginBottom: SIZES.small,
      },
      menuSection: {
        backgroundColor: colors.cardBackground,
        borderRadius: SIZES.medium,
        marginBottom: SIZES.medium,
        ...SHADOWS.medium,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: `${colors.primary}20`,
      },
      menuItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: SIZES.small,
        paddingHorizontal: SIZES.medium,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      },
      menuIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: `${colors.primary}15`,
        justifyContent: "center",
        alignItems: "center",
        marginRight: SIZES.medium,
      },
      menuItemText: {
        fontFamily: "medium",
        fontSize: SIZES.medium,
        color: colors.text,
        flex: 1,
      },
      logoutButton: {
        flexDirection: "row",
        backgroundColor: colors.primary,
        paddingVertical: SIZES.small,
        paddingHorizontal: SIZES.medium,
        borderRadius: SIZES.medium,
        marginBottom: SIZES.medium,
        justifyContent: "center",
        alignItems: "center",
        ...SHADOWS.small,
      },
      logoutButtonText: {
        fontFamily: "bold",
        fontSize: SIZES.medium,
        color: colors.lightWhite,
        marginLeft: SIZES.small,
      },
      versionContainer: {
        alignItems: "center",
        marginBottom: 50,
      },
      versionText: {
        fontFamily: "regular",
        fontSize: SIZES.small,
        color: colors.gray,
      },
      // Help center modal styles
      modalBackdrop: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
      },
      modalContainer: {
        width: "90%",
        maxHeight: "80%",
        backgroundColor: colors.background,
        borderRadius: 20,
        overflow: "hidden",
        ...SHADOWS.large,
      },
      modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 16,
        backgroundColor: colors.primary,
      },
      modalTitle: {
        fontFamily: "bold",
        fontSize: 18,
        color: colors.lightWhite,
      },
      modalCloseButton: {
        padding: 8,
      },
      modalContent: {
        padding: 16,
      },
      contactSupportButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.primary,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginTop: 20,
        marginBottom: 20,
      },
      contactSupportText: {
        fontFamily: "medium",
        fontSize: 16,
        color: colors.lightWhite,
        marginLeft: 8,
      },
      achievementsSection: {
        marginBottom: 20,
      },
      userTagsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginTop: 4,
      },
      wishlistBadge: {
        position: "absolute",
        top: -8,
        right: -8,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: theme === "dark" ? "#FF6B6B" : "#FF3B30",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 999,
        borderWidth: 1.5,
        borderColor: colors.background,
      },
      wishlistNumber: {
        fontSize: 10,
        fontWeight: "bold",
        color: colors.lightWhite,
      },
    })

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    )
  }

  if (!user) {
    // User is not logged in - more compact design with animations
    return (
      <View style={styles.container}>
        <StatusBar barStyle={theme === "dark" ? "light-content" : "dark-content"} />

        {/* Smaller header */}
        <View style={[styles.notLoggedInHeader, { backgroundColor: colors.primary }]}>
          <Text style={styles.headerTitle}>Profile</Text>
          <ThemeToggle />
        </View>

        <ScrollView style={styles.notLoggedInContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.notLoggedInContent}>
            {/* Profile card with image and text */}
            <View style={styles.profileCard}>
              <AnimatedProfileImage
                style={styles.placeholderImageContainer}
                defaultImage={require("../../assets/images/profile.jpg")}
                colors={colors}
              />
              <View style={styles.profileCardContent}>
                <Text style={styles.notLoggedInText}>Welcome to DecorMate</Text>
                <Text style={styles.notLoggedInSubText}>Sign in to access your profile and preferences</Text>
                <View style={styles.buttonContainer}>
                  <AnimatedButton style={styles.loginButton} onPress={navigateToLogin}>
                    <Text style={styles.loginButtonText}>Login</Text>
                  </AnimatedButton>
                </View>
              </View>
            </View>

            {/* Create account button */}
            <AnimatedButton style={styles.registerButton} onPress={() => router.push("/signup")}>
              <Text style={styles.registerButtonText}>Create an Account</Text>
            </AnimatedButton>

            {/* Feature highlights */}
            <View style={styles.featureContainer}>
              <Text style={styles.featureTitle}>What you can do with an account:</Text>
              <View style={styles.featureGrid}>
                <View style={styles.featureItem}>
                  <Ionicons name="heart" size={22} color={colors.primary} style={styles.featureIcon} />
                  <Text style={styles.featureText}>Save Favorites</Text>
                </View>

                <View style={styles.featureItem}>
                  <FontAwesome5 name="user-cog" size={20} color={colors.primary} style={styles.featureIcon} />
                  <Text style={styles.featureText}>Personalize</Text>
                </View>

                <View style={styles.featureItem}>
                  <Ionicons name="chatbubble-ellipses" size={22} color={colors.primary} style={styles.featureIcon} />
                  <Text style={styles.featureText}>Chat Bot</Text>
                </View>

                <View style={styles.featureItem}>
                  <MaterialCommunityIcons name="sofa" size={22} color={colors.primary} style={styles.featureIcon} />
                  <Text style={styles.featureText}>Home Decor</Text>
                </View>

                <View style={styles.featureItem}>
                  <MaterialIcons name="recommend" size={22} color={colors.primary} style={styles.featureIcon} />
                  <Text style={styles.featureText}>AI Recommendations</Text>
                </View>

                <View style={styles.featureItem}>
                  <MaterialCommunityIcons
                    name="augmented-reality"
                    size={22}
                    color={colors.primary}
                    style={styles.featureIcon}
                  />
                  <Text style={styles.featureText}>Try with AR</Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    )
  }

  // User is logged in - more compact and professional design with animations
  // Prioritize MongoDB profile image if available
  const profileImageUrl = mongoUser?.profileImageURL || user.photoURL

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Smaller header */}
      <View style={[styles.profileHeader, { backgroundColor: colors.primary }]}>
        <View style={styles.profileHeaderContent}>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <ThemeToggle />
          </View>
        </View>
      </View>

      <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
        {/* Profile info section */}
        <View style={styles.profileSection}>
          <AnimatedProfileImage
            style={styles.profileImageContainer}
            imageUrl={profileImage || mongoUser?.profileImageURL || user.photoURL}
            defaultImage={require("../../assets/images/profile.jpg")}
            imageKey={imageKey}
            colors={colors}
            onError={(e) => {
              console.error("Image loading error:", e.nativeEvent.error)
              console.log("Failed image URL:", profileImage || mongoUser?.profileImageURL || user.photoURL)
              // Fallback to default image on error
              setProfileImage(null)
            }}
          />

          <View style={styles.profileInfo}>
            <View style={styles.userNameContainer}>
              <Text style={styles.userName}>{mongoUser?.displayName || user.displayName || "User"}</Text>
            </View>
            {userTags.length > 0 && (
              <View style={styles.userTagsContainer}>
                {userTags.map((tag, index) => (
                  <AchievementTag key={index} title={tag} colors={colors} />
                ))}
              </View>
            )}
            <Text style={styles.userEmail}>{mongoUser?.email || user.email || "email@example.com"}</Text>
          </View>
        </View>

        {/* Wishlist count */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{wishlistCount}</Text>
            <Text style={styles.statLabel}>Wishlist</Text>
          </View>
        </View>

         {/* AR and AI Feature Buttons */}
         <View style={styles.featureButtonsContainer}>
          <FeatureButton
            icon={<MaterialCommunityIcons name="augmented-reality" size={24} color={colors.primary} />}
            label="AR Views"
            value={arUsageCount}
            onPress={navigateToAR}
            colors={colors}
          />
          <FeatureButton
            icon={<MaterialIcons name="recommend" size={24} color={colors.primary} />}
            label="AI Suggestions"
            value={aiRecommendationsCount}
            onPress={navigateToAI}
            colors={colors}
          />
        </View>

        {/* Achievements Section - Always visible */}
        <Text style={styles.sectionTitle}>Achievements</Text>
        <View style={styles.achievementsSection}>
          <AchievementBadge
            icon={<AntDesign name="heart" size={24} color={colors.primary} />}
            title="Wishlist Enthusiast"
            description="Add 5 items to your wishlist"
            progress={wishlistProgress}
            colors={colors}
          />
          <AchievementBadge
            icon={<MaterialIcons name="recommend" size={24} color={colors.primary} />}
            title="AI Recommendations Pro"
            description="Use 10 AI product recommendations"
            progress={aiRecommendationsProgress}
            colors={colors}
          />
          <AchievementBadge
            icon={<MaterialCommunityIcons name="augmented-reality" size={24} color={colors.primary} />}
            title="AR Explorer"
            description="Try 10 products in AR view"
            progress={arExplorerProgress}
            colors={colors}
          />
        </View>

        {/* Menu sections with titles */}
        <Text style={styles.sectionTitle}>Account Settings</Text>
        <View style={styles.menuSection}>
          <AnimatedMenuItem
            style={styles.menuItem}
            icon={<Ionicons name="heart" size={20} color={colors.primary} />}
            text="My Wishlist"
            chevron={<Ionicons name="chevron-forward" size={20} color={colors.gray} />}
            onPress={navigateToWishlist}
            colors={colors}
          />

          <AnimatedMenuItem
            style={styles.menuItem}
            icon={<Ionicons name="chatbubble-ellipses" size={20} color={colors.primary} />}
            text="Try out Chatbot"
            chevron={<Ionicons name="chevron-forward" size={20} color={colors.gray} />}
            onPress={() => router.push("/components/ChatScreen")}
            colors={colors}
          />

          <AnimatedMenuItem
            style={styles.menuItem}
            icon={<MaterialCommunityIcons name="augmented-reality" size={20} color={colors.primary} />}
            text="Try AR"
            chevron={<Ionicons name="chevron-forward" size={20} color={colors.gray} />}
            onPress={navigateToAR}
            colors={colors}
          />

          <AnimatedMenuItem
            style={styles.menuItem}
            icon={<Ionicons name="settings" size={20} color={colors.primary} />}
            text="Settings"
            chevron={<Ionicons name="chevron-forward" size={20} color={colors.gray} />}
            onPress={navigateToSettings}
            colors={colors}
            isLast={true}
          />
        </View>

        <Text style={styles.sectionTitle}>Support</Text>
        <View style={styles.menuSection}>
          <AnimatedMenuItem
            style={styles.menuItem}
            icon={<Ionicons name="help-circle" size={20} color={colors.primary} />}
            text="Help Center"
            chevron={<Ionicons name="chevron-forward" size={20} color={colors.gray} />}
            onPress={() => setHelpCenterVisible(true)}
            colors={colors}
          />

          <AnimatedMenuItem
            style={styles.menuItem}
            icon={<Ionicons name="mail" size={20} color={colors.primary} />}
            text="Contact Support"
            chevron={<Ionicons name="chevron-forward" size={20} color={colors.gray} />}
            onPress={contactSupport}
            colors={colors}
            isLast={true}
          />
        </View>

        <AnimatedButton style={styles.logoutButton} onPress={handleLogout}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <MaterialIcons name="logout" size={20} color="white" />
            <Text style={styles.logoutButtonText}>Logout</Text>
          </View>
        </AnimatedButton>

        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>Version 1.0.0</Text>
        </View>
      </ScrollView>

      {/* Help Center Modal with static FAQs */}
      <Modal
        visible={helpCenterVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setHelpCenterVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Help Center</Text>
              <TouchableOpacity style={styles.modalCloseButton} onPress={() => setHelpCenterVisible(false)}>
                <Ionicons name="close" size={24} color={colors.lightWhite} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: height * 0.6 }}>
              <View style={styles.modalContent}>
                {FAQS.map((faq) => (
                  <CollapsibleFAQItem key={faq.id} item={faq} colors={colors} />
                ))}

                <TouchableOpacity style={styles.contactSupportButton} onPress={contactSupport}>
                  <Ionicons name="mail-outline" size={20} color={colors.lightWhite} />
                  <Text style={styles.contactSupportText}>Contact Support</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
      <DevelopmentPopup
        visible={developmentPopupVisible}
        onClose={() => setDevelopmentPopupVisible(false)}
        featureName={developmentFeature}
      />
    </View>
  )
}

export default Profile

