"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  AppState,
  Modal,
  FlatList,
  Animated,
  Dimensions,
  TextInput,
  Keyboard,
  Image,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Ionicons, Fontisto, MaterialIcons, Feather } from "@expo/vector-icons"
import { Welcome, Carousel, Headings, ProductRow } from "../components"
import Categories from "../components/home/Categories"
import VerticalProductList from "../components/home/VerticalProductList"
import { router } from "expo-router"
import { useAuth } from "../../context/authContext"
import { useNavigation } from "@react-navigation/native"
import useFetch from "../../hook/useFetch"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useFocusEffect } from "@react-navigation/native"
import { DeviceEventEmitter } from "react-native"
import { createOrUpdateUser, getWishlist, checkUserExists } from "../../utils/DekorApi"
import { useTheme } from "../../context/themeContext"
import ThemeToggle from "../components/ThemeToggle"
import { WISHLIST_UPDATED_EVENT, WISHLIST_COUNT_CACHE, USER_LOCATION_KEY } from "../constants/events"

// Comprehensive list of countries with flags
const COUNTRIES = [
  { id: "AF", name: "Afghanistan", flag: "🇦🇫" },
  { id: "AL", name: "Albania", flag: "🇦🇱" },
  { id: "DZ", name: "Algeria", flag: "🇩🇿" },
  { id: "AD", name: "Andorra", flag: "🇦🇩" },
  { id: "AO", name: "Angola", flag: "🇦🇴" },
  { id: "AG", name: "Antigua and Barbuda", flag: "🇦🇬" },
  { id: "AR", name: "Argentina", flag: "🇦🇷" },
  { id: "AM", name: "Armenia", flag: "🇦🇲" },
  { id: "AU", name: "Australia", flag: "🇦🇺" },
  { id: "AT", name: "Austria", flag: "🇦🇹" },
  { id: "AZ", name: "Azerbaijan", flag: "🇦🇿" },
  { id: "BS", name: "Bahamas", flag: "🇧🇸" },
  { id: "BH", name: "Bahrain", flag: "🇧🇭" },
  { id: "BD", name: "Bangladesh", flag: "🇧🇩" },
  { id: "BB", name: "Barbados", flag: "🇧🇧" },
  { id: "BY", name: "Belarus", flag: "🇧🇾" },
  { id: "BE", name: "Belgium", flag: "🇧🇪" },
  { id: "BZ", name: "Belize", flag: "🇧🇿" },
  { id: "BJ", name: "Benin", flag: "🇧🇯" },
  { id: "BT", name: "Bhutan", flag: "🇧🇹" },
  { id: "BO", name: "Bolivia", flag: "🇧🇴" },
  { id: "BA", name: "Bosnia and Herzegovina", flag: "🇧🇦" },
  { id: "BW", name: "Botswana", flag: "🇧🇼" },
  { id: "BR", name: "Brazil", flag: "🇧🇷" },
  { id: "BN", name: "Brunei", flag: "🇧🇳" },
  { id: "BG", name: "Bulgaria", flag: "🇧🇬" },
  { id: "BF", name: "Burkina Faso", flag: "🇧🇫" },
  { id: "BI", name: "Burundi", flag: "🇧🇮" },
  { id: "CV", name: "Cabo Verde", flag: "🇨🇻" },
  { id: "KH", name: "Cambodia", flag: "🇰🇭" },
  { id: "CM", name: "Cameroon", flag: "🇨🇲" },
  { id: "CA", name: "Canada", flag: "🇨🇦" },
  { id: "CF", name: "Central African Republic", flag: "🇨🇫" },
  { id: "TD", name: "Chad", flag: "🇹🇩" },
  { id: "CL", name: "Chile", flag: "🇨🇱" },
  { id: "CN", name: "China", flag: "🇨🇳" },
  { id: "CO", name: "Colombia", flag: "🇨🇴" },
  { id: "KM", name: "Comoros", flag: "🇰🇲" },
  { id: "CG", name: "Congo", flag: "🇨🇬" },
  { id: "CR", name: "Costa Rica", flag: "🇨🇷" },
  { id: "HR", name: "Croatia", flag: "🇭🇷" },
  { id: "CU", name: "Cuba", flag: "🇨🇺" },
  { id: "CY", name: "Cyprus", flag: "🇨🇾" },
  { id: "CZ", name: "Czech Republic", flag: "🇨🇿" },
  { id: "DK", name: "Denmark", flag: "🇩🇰" },
  { id: "DJ", name: "Djibouti", flag: "🇩🇯" },
  { id: "DM", name: "Dominica", flag: "🇩🇲" },
  { id: "DO", name: "Dominican Republic", flag: "🇩🇴" },
  { id: "EC", name: "Ecuador", flag: "🇪🇨" },
  { id: "EG", name: "Egypt", flag: "🇪🇬" },
  { id: "SV", name: "El Salvador", flag: "🇸🇻" },
  { id: "GQ", name: "Equatorial Guinea", flag: "🇬🇶" },
  { id: "ER", name: "Eritrea", flag: "🇪🇷" },
  { id: "EE", name: "Estonia", flag: "🇪🇪" },
  { id: "SZ", name: "Eswatini", flag: "🇸🇿" },
  { id: "ET", name: "Ethiopia", flag: "🇪🇹" },
  { id: "FJ", name: "Fiji", flag: "🇫🇯" },
  { id: "FI", name: "Finland", flag: "🇫🇮" },
  { id: "FR", name: "France", flag: "🇫🇷" },
  { id: "GA", name: "Gabon", flag: "🇬🇦" },
  { id: "GM", name: "Gambia", flag: "🇬🇲" },
  { id: "GE", name: "Georgia", flag: "🇬🇪" },
  { id: "DE", name: "Germany", flag: "🇩🇪" },
  { id: "GH", name: "Ghana", flag: "🇬🇭" },
  { id: "GR", name: "Greece", flag: "🇬🇷" },
  { id: "GD", name: "Grenada", flag: "🇬🇩" },
  { id: "GT", name: "Guatemala", flag: "🇬🇹" },
  { id: "GN", name: "Guinea", flag: "🇬🇳" },
  { id: "GW", name: "Guinea-Bissau", flag: "🇬🇼" },
  { id: "GY", name: "Guyana", flag: "🇬🇾" },
  { id: "HT", name: "Haiti", flag: "🇭🇹" },
  { id: "HN", name: "Honduras", flag: "🇭🇳" },
  { id: "HU", name: "Hungary", flag: "🇭🇺" },
  { id: "IS", name: "Iceland", flag: "🇮🇸" },
  { id: "IN", name: "India", flag: "🇮🇳" },
  { id: "ID", name: "Indonesia", flag: "🇮🇩" },
  { id: "IR", name: "Iran", flag: "🇮🇷" },
  { id: "IQ", name: "Iraq", flag: "🇮🇶" },
  { id: "IE", name: "Ireland", flag: "🇮🇪" },
  { id: "IL", name: "Israel", flag: "🇮🇱" },
  { id: "IT", name: "Italy", flag: "🇮🇹" },
  { id: "JM", name: "Jamaica", flag: "🇯🇲" },
  { id: "JP", name: "Japan", flag: "🇯🇵" },
  { id: "JO", name: "Jordan", flag: "🇯🇴" },
  { id: "KZ", name: "Kazakhstan", flag: "🇰🇿" },
  { id: "KE", name: "Kenya", flag: "🇰🇪" },
  { id: "KI", name: "Kiribati", flag: "🇰🇮" },
  { id: "KP", name: "North Korea", flag: "🇰🇵" },
  { id: "KR", name: "South Korea", flag: "🇰🇷" },
  { id: "KW", name: "Kuwait", flag: "🇰🇼" },
  { id: "KG", name: "Kyrgyzstan", flag: "🇰🇬" },
  { id: "LA", name: "Laos", flag: "🇱🇦" },
  { id: "LV", name: "Latvia", flag: "🇱🇻" },
  { id: "LB", name: "Lebanon", flag: "🇱🇧" },
  { id: "LS", name: "Lesotho", flag: "🇱🇸" },
  { id: "LR", name: "Liberia", flag: "🇱🇷" },
  { id: "LY", name: "Libya", flag: "🇱🇾" },
  { id: "LI", name: "Liechtenstein", flag: "🇱🇮" },
  { id: "LT", name: "Lithuania", flag: "🇱🇹" },
  { id: "LU", name: "Luxembourg", flag: "🇱🇺" },
  { id: "MG", name: "Madagascar", flag: "🇲🇬" },
  { id: "MW", name: "Malawi", flag: "🇲🇼" },
  { id: "MY", name: "Malaysia", flag: "🇲🇾" },
  { id: "MV", name: "Maldives", flag: "🇲🇻" },
  { id: "ML", name: "Mali", flag: "🇲🇱" },
  { id: "MT", name: "Malta", flag: "🇲🇹" },
  { id: "MH", name: "Marshall Islands", flag: "🇲🇭" },
  { id: "MR", name: "Mauritania", flag: "🇲🇷" },
  { id: "MU", name: "Mauritius", flag: "🇲🇺" },
  { id: "MX", name: "Mexico", flag: "🇲🇽" },
  { id: "FM", name: "Micronesia", flag: "🇫🇲" },
  { id: "MD", name: "Moldova", flag: "🇲🇩" },
  { id: "MC", name: "Monaco", flag: "🇲🇨" },
  { id: "MN", name: "Mongolia", flag: "🇲🇳" },
  { id: "ME", name: "Montenegro", flag: "🇲🇪" },
  { id: "MA", name: "Morocco", flag: "🇲🇦" },
  { id: "MZ", name: "Mozambique", flag: "🇲🇿" },
  { id: "MM", name: "Myanmar", flag: "🇲🇲" },
  { id: "NA", name: "Namibia", flag: "🇳🇦" },
  { id: "NR", name: "Nauru", flag: "🇳🇷" },
  { id: "NP", name: "Nepal", flag: "🇳🇵" },
  { id: "NL", name: "Netherlands", flag: "🇳🇱" },
  { id: "NZ", name: "New Zealand", flag: "🇳🇿" },
  { id: "NI", name: "Nicaragua", flag: "🇳🇮" },
  { id: "NE", name: "Niger", flag: "🇳🇪" },
  { id: "NG", name: "Nigeria", flag: "🇳🇬" },
  { id: "MK", name: "North Macedonia", flag: "🇲🇰" },
  { id: "NO", name: "Norway", flag: "🇳🇴" },
  { id: "OM", name: "Oman", flag: "🇴🇲" },
  { id: "PK", name: "Pakistan", flag: "🇵🇰" },
  { id: "PW", name: "Palau", flag: "🇵🇼" },
  { id: "PA", name: "Panama", flag: "🇵🇦" },
  { id: "PG", name: "Papua New Guinea", flag: "🇵🇬" },
  { id: "PY", name: "Paraguay", flag: "🇵🇾" },
  { id: "PE", name: "Peru", flag: "🇵🇪" },
  { id: "PH", name: "Philippines", flag: "🇵🇭" },
  { id: "PL", name: "Poland", flag: "🇵🇱" },
  { id: "PT", name: "Portugal", flag: "🇵🇹" },
  { id: "QA", name: "Qatar", flag: "🇶🇦" },
  { id: "RO", name: "Romania", flag: "🇷🇴" },
  { id: "RU", name: "Russia", flag: "🇷🇺" },
  { id: "RW", name: "Rwanda", flag: "🇷🇼" },
  { id: "KN", name: "Saint Kitts and Nevis", flag: "🇰🇳" },
  { id: "LC", name: "Saint Lucia", flag: "🇱🇨" },
  { id: "VC", name: "Saint Vincent and the Grenadines", flag: "🇻🇨" },
  { id: "WS", name: "Samoa", flag: "🇼🇸" },
  { id: "SM", name: "San Marino", flag: "🇸🇲" },
  { id: "ST", name: "Sao Tome and Principe", flag: "🇸🇹" },
  { id: "SA", name: "Saudi Arabia", flag: "🇸🇦" },
  { id: "SN", name: "Senegal", flag: "🇸🇳" },
  { id: "RS", name: "Serbia", flag: "🇷🇸" },
  { id: "SC", name: "Seychelles", flag: "🇸🇨" },
  { id: "SL", name: "Sierra Leone", flag: "🇸🇱" },
  { id: "SG", name: "Singapore", flag: "🇸🇬" },
  { id: "SK", name: "Slovakia", flag: "🇸🇰" },
  { id: "SI", name: "Slovenia", flag: "🇸🇮" },
  { id: "SB", name: "Solomon Islands", flag: "🇸🇧" },
  { id: "SO", name: "Somalia", flag: "🇸🇴" },
  { id: "ZA", name: "South Africa", flag: "🇿🇦" },
  { id: "SS", name: "South Sudan", flag: "🇸🇸" },
  { id: "ES", name: "Spain", flag: "🇪🇸" },
  { id: "LK", name: "Sri Lanka", flag: "🇱🇰" },
  { id: "SD", name: "Sudan", flag: "🇸🇩" },
  { id: "SR", name: "Suriname", flag: "🇸🇷" },
  { id: "SE", name: "Sweden", flag: "🇸🇪" },
  { id: "CH", name: "Switzerland", flag: "🇨🇭" },
  { id: "SY", name: "Syria", flag: "🇸🇾" },
  { id: "TW", name: "Taiwan", flag: "🇹🇼" },
  { id: "TJ", name: "Tajikistan", flag: "🇹🇯" },
  { id: "TZ", name: "Tanzania", flag: "🇹🇿" },
  { id: "TH", name: "Thailand", flag: "🇹🇭" },
  { id: "TL", name: "Timor-Leste", flag: "🇹🇱" },
  { id: "TG", name: "Togo", flag: "🇹🇬" },
  { id: "TO", name: "Tonga", flag: "🇹🇴" },
  { id: "TT", name: "Trinidad and Tobago", flag: "🇹🇹" },
  { id: "TN", name: "Tunisia", flag: "🇹🇳" },
  { id: "TR", name: "Turkey", flag: "🇹🇷" },
  { id: "TM", name: "Turkmenistan", flag: "🇹🇲" },
  { id: "TV", name: "Tuvalu", flag: "🇹🇻" },
  { id: "UG", name: "Uganda", flag: "🇺🇬" },
  { id: "UA", name: "Ukraine", flag: "🇺🇦" },
  { id: "AE", name: "United Arab Emirates", flag: "🇦🇪" },
  { id: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { id: "US", name: "United States", flag: "🇺🇸" },
  { id: "UY", name: "Uruguay", flag: "🇺🇾" },
  { id: "UZ", name: "Uzbekistan", flag: "🇺🇿" },
  { id: "VU", name: "Vanuatu", flag: "🇻🇺" },
  { id: "VA", name: "Vatican City", flag: "🇻🇦" },
  { id: "VE", name: "Venezuela", flag: "🇻🇪" },
  { id: "VN", name: "Vietnam", flag: "🇻🇳" },
  { id: "YE", name: "Yemen", flag: "🇾🇪" },
  { id: "ZM", name: "Zambia", flag: "🇿🇲" },
  { id: "ZW", name: "Zimbabwe", flag: "🇿🇼" },
]

const { width, height } = Dimensions.get("window")

const Home = () => {
  const { user } = useAuth()
  const { colors: themeColors, theme } = useTheme()
  const navigation = useNavigation()
  const [wishlistCount, setWishlistCount] = useState(0)
  const { data, isLoading: productsLoading, error } = useFetch()
  const [appState, setAppState] = useState(AppState.currentState)
  const [isAppLoading, setIsAppLoading] = useState(false)
  const [locationModalVisible, setLocationModalVisible] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState({ id: "CA", name: "Canada", flag: "🇨🇦" })
  const [searchQuery, setSearchQuery] = useState("")
  const [filteredCountries, setFilteredCountries] = useState(COUNTRIES)
  
  // New state for product filtering
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [showVerticalView, setShowVerticalView] = useState(true)

  // Update the colors object to use the specific theme colors
  const colors = {
    ...themeColors,
    primary: theme === "dark" ? "#21AF85" : "#1D4E4F",
    text: theme === "dark" ? "#FFFFFF" : themeColors.text,
    lightWhite: "#FFFFFF",
    gray: theme === "dark" ? "#CCCCCC" : themeColors.gray || "#888888",
    muted: theme === "dark" ? "#AAAAAA" : themeColors.muted || "#999999",
    heartColor: theme === "dark" ? "#21AF85" : "#1D4E4F", // Specific color for heart icon
  }

  const modalAnimation = useRef(new Animated.Value(0)).current
  const backdropOpacity = modalAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.8],
  })
  const modalTranslateY = modalAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [height, 0],
  })
  const searchInputRef = useRef(null)

  // Load saved location on startup
  useEffect(() => {
    const loadSavedLocation = async () => {
      try {
        const savedLocation = await AsyncStorage.getItem(USER_LOCATION_KEY)
        if (savedLocation) {
          setSelectedLocation(JSON.parse(savedLocation))
        }
      } catch (error) {
        console.error("Error loading saved location:", error)
      }
    }

    loadSavedLocation()
  }, [])

  // Save location when it changes
  useEffect(() => {
    const saveLocation = async () => {
      try {
        await AsyncStorage.setItem(USER_LOCATION_KEY, JSON.stringify(selectedLocation))
      } catch (error) {
        console.error("Error saving location:", error)
      }
    }

    saveLocation()
  }, [selectedLocation])

  // Filter countries based on search query
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredCountries(COUNTRIES)
    } else {
      const query = searchQuery.toLowerCase()
      const filtered = COUNTRIES.filter((country) => country.name.toLowerCase().includes(query))
      setFilteredCountries(filtered)
    }
  }, [searchQuery])

  // Animation for modal
  const showLocationModal = () => {
    setLocationModalVisible(true)
    setSearchQuery("")
    setFilteredCountries(COUNTRIES)

    Animated.spring(modalAnimation, {
      toValue: 1,
      tension: 70,
      friction: 12,
      useNativeDriver: true,
    }).start(() => {
      // Focus the search input after animation completes
      if (searchInputRef.current) {
        setTimeout(() => {
          searchInputRef.current.focus()
        }, 100)
      }
    })
  }

  const hideLocationModal = () => {
    // Dismiss keyboard first
    Keyboard.dismiss()

    Animated.spring(modalAnimation, {
      toValue: 0,
      tension: 70,
      friction: 12,
      useNativeDriver: true,
    }).start(() => {
      setLocationModalVisible(false)
    })
  }

  const handleLocationSelect = (location) => {
    setSelectedLocation(location)
    hideLocationModal()
  }

  // Function to fetch wishlist count with caching
  const fetchWishlistCount = useCallback(async () => {
    if (!user) {
      setWishlistCount(0)
      return
    }

    // Check if we have a cached count first
    try {
      const cachedCountStr = await AsyncStorage.getItem(`${WISHLIST_COUNT_CACHE}_${user.uid}`)
      if (cachedCountStr) {
        const { count, timestamp } = JSON.parse(cachedCountStr)
        // Use cached count if it's less than 5 minutes old
        if (Date.now() - timestamp < 5 * 60 * 1000) {
          setWishlistCount(count)
          return
        }
      }
    } catch (error) {
      // Silently handle cache errors
    }

    // If no valid cache, fetch from API
    if (productsLoading) return

    setIsAppLoading(true)
    try {
      // First check if user exists in MongoDB
      const userExists = await checkUserExists(user.uid)

      if (userExists) {
        // User exists, get wishlist
        const wishlistItems = await getWishlist(user.uid)
        const count = wishlistItems.length || 0

        // Update state
        setWishlistCount(count)

        // Cache the count
        await AsyncStorage.setItem(
          `${WISHLIST_COUNT_CACHE}_${user.uid}`,
          JSON.stringify({ count, timestamp: Date.now() }),
        )
      } else {
        // User doesn't exist in MongoDB yet, create them silently
        try {
          // Get user data from AsyncStorage
          const userDataString = await AsyncStorage.getItem("userData")
          if (userDataString) {
            const userData = JSON.parse(userDataString)

            // Create user in MongoDB
            await createOrUpdateUser({
              firebaseUID: user.uid,
              displayName: userData.name || user.displayName || "User",
              email: userData.email || user.email || "",
            })

            // New user has empty wishlist
            setWishlistCount(0)

            // Cache the count
            await AsyncStorage.setItem(
              `${WISHLIST_COUNT_CACHE}_${user.uid}`,
              JSON.stringify({ count: 0, timestamp: Date.now() }),
            )
          }
        } catch (createError) {
          // Silently handle user creation errors
        }
      }
    } catch (error) {
      // Silently handle all errors to prevent console spam

      // Use cached count if available (fallback)
      try {
        const cachedCountStr = await AsyncStorage.getItem(`${WISHLIST_COUNT_CACHE}_${user.uid}`)
        if (cachedCountStr) {
          const { count } = JSON.parse(cachedCountStr)
          setWishlistCount(count)
        }
      } catch (cacheError) {
        // Silently handle cache errors
      }
    } finally {
      setIsAppLoading(false)
    }
  }, [user, productsLoading])

  // Set up event listener for wishlist updates
  useEffect(() => {
    // Create a function to handle the wishlist updated event
    const handleWishlistUpdated = async (data) => {
      // If count is provided in the event data, update immediately
      if (data && typeof data.count === "number") {
        setWishlistCount(data.count)

        // Also update the cache with the new count
        if (user) {
          try {
            await AsyncStorage.setItem(
              `${WISHLIST_COUNT_CACHE}_${user.uid}`,
              JSON.stringify({ count: data.count, timestamp: Date.now() }),
            )
          } catch (error) {
            /* Silently handle errors */
          }
        }
      } else {
        // If no count provided, invalidate cache and fetch
        if (user) {
          AsyncStorage.removeItem(`${WISHLIST_COUNT_CACHE}_${user.uid}`)
            .then(() => fetchWishlistCount())
            .catch(() => {
              /* Silently handle errors */
            })
        }
      }
    }

    // Add event listener using DeviceEventEmitter
    DeviceEventEmitter.addListener(WISHLIST_UPDATED_EVENT, handleWishlistUpdated)

    // Clean up event listener
    return () => {
      DeviceEventEmitter.removeAllListeners(WISHLIST_UPDATED_EVENT)
    }
  }, [fetchWishlistCount, user])

  // Fetch wishlist count when component mounts or user changes
  useEffect(() => {
    fetchWishlistCount()
  }, [user, fetchWishlistCount])

  // Refresh wishlist count when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchWishlistCount()
    }, [fetchWishlistCount]),
  )

  // Refresh wishlist count when app comes to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (appState.match(/inactive|background/) && nextAppState === "active") {
        fetchWishlistCount()
      }
      setAppState(nextAppState)
    })

    return () => {
      subscription.remove()
    }
  }, [appState, fetchWishlistCount])

  // Handle shopping bag icon press
  const handleWishlistPress = () => {
    if (user) {
      router.push("/screens/Wishlist")
    }
    if (!user) {
      Alert.alert("Login Required", "Please login to add items to your wishlist", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/login") },
      ])
      return
    }
  }

  // Filter handlers
  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId)
  }

  const handleToggleView = () => {
    setShowVerticalView(!showVerticalView)
  }

  // Update the styles object to be more dark mode friendly
  const styles = StyleSheet.create({
    appBarWrapper: {
      paddingHorizontal: 20,
      paddingTop: 10,
    },
    appBar: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    locationContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
    },
    locationButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingVertical: 6,
      paddingHorizontal: 10,
      borderRadius: 20,
      backgroundColor: colors.card,
      borderWidth: 1,
      // Use primary color border
      borderColor: theme === "dark" ? colors.primary : colors.border,
      elevation: 2,
      shadowColor: colors.text,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    location: {
      fontSize: 14,
      color: colors.text,
      fontWeight: "500",
    },
    locationFlag: {
      fontSize: 16,
      marginRight: 2,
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
    cartCount: {
      position: "absolute",
      bottom: 16,
      width: 16,
      height: 16,
      borderRadius: 8,
      alignItems: "center",
      backgroundColor: colors.primary,
      justifyContent: "center",
      zIndex: 999,
    },
    cartNumber: {
      fontSize: 10,
      color: colors.lightWhite || "#fff",
    },
    carouselContainer: {
      width: "100%",
      marginVertical: 10,
    },
    productSection: {
      flex: 1,
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    modalBackdrop: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "#000",
    },
    modalContainer: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: colors.background,
      overflow: "hidden",
      shadowColor: colors.text,
      shadowOffset: {
        width: 0,
        height: -3,
      },
      shadowOpacity: 0.27,
      shadowRadius: 4.65,
      elevation: 6,
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingVertical: 55,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: theme === "dark" ? "#21AF85" : "#1D4E4F",
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: "600",
      color: colors.lightWhite,
    },
    closeButton: {
      padding: 8,
      borderRadius: 20,
      backgroundColor: `${colors.lightWhite}20`,
    },
    searchContainer: {
      paddingHorizontal: 20,
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: theme === "dark" ? "#21AF85" : "#1D4E4F",
    },
    searchInputContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.background,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: colors.background,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      color: colors.text,
      marginLeft: 8,
      paddingVertical: 4,
    },
    locationItem: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 15,
      paddingHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    locationItemSelected: {
      backgroundColor: theme === "dark" ? `${colors.primary}30` : `${colors.primary}15`,
    },
    locationItemFlag: {
      fontSize: 22,
      marginRight: 12,
    },
    locationItemName: {
      fontSize: 16,
      color: colors.text,
      fontFamily: "medium",
    },
    checkIcon: {
      marginLeft: "auto",
      color: colors.primary,
    },
    emptyResults: {
      padding: 20,
      alignItems: "center",
      justifyContent: "center",
    },
    emptyResultsText: {
      fontSize: 16,
      color: colors.muted,
      textAlign: "center",
    },
    // New styles for search bar and features
    searchContainer: {
      paddingHorizontal: 20,
      paddingVertical: 15,
    },
    searchBar: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.searchBackground,
      borderRadius: 25,
      paddingHorizontal: 15,
      paddingVertical: 12,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    searchIcon: {
      marginRight: 10,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      paddingVertical: 0,
    },
    featuresSection: {
      paddingHorizontal: 20,
      paddingVertical: 20,
      paddingBottom: 100, // Add extra padding to avoid bottom nav overlap
    },
    featuresTitle: {
      fontSize: 24,
      fontWeight: "bold",
      marginBottom: 20,
      textAlign: "center",
    },
    featuresGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
    },
    featureCard: {
      width: "48%",
      backgroundColor: colors.cardBackground,
      borderRadius: 15,
      padding: 15,
      marginBottom: 15,
      alignItems: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    featureIcon: {
      width: 50,
      height: 50,
      borderRadius: 25,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 10,
    },
    featureTitle: {
      fontSize: 16,
      fontWeight: "600",
      marginBottom: 5,
      textAlign: "center",
    },
    featureSubtitle: {
      fontSize: 12,
      textAlign: "center",
      lineHeight: 16,
    },
    featuredProductsHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 15,
    },
    featuredProductsTitle: {
      fontSize: 18,
      fontWeight: "bold",
    },
    viewAllButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
    },
    viewAllText: {
      fontSize: 14,
      fontWeight: "600",
    },
    featuredProductsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
    },
    featuredProductCard: {
      width: "48%",
      marginBottom: 15,
      borderRadius: 12,
      overflow: "hidden",
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    featuredProductImage: {
      width: "100%",
      height: 120,
    },
    featuredProductInfo: {
      padding: 10,
    },
    featuredProductTitle: {
      fontSize: 14,
      fontWeight: "600",
      marginBottom: 5,
    },
    featuredProductPrice: {
      fontSize: 16,
      fontWeight: "bold",
    },
    loadingText: {
      borderRadius: 4,
    },
    emptyState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 40,
    },
    emptyText: {
      fontSize: 16,
      textAlign: "center",
    },
  })

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView 
        contentContainerStyle={{ flexGrow: 1 }} 
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
      >
        {/* App Bar */}
        <View style={styles.appBarWrapper}>
          <View style={styles.appBar}>
            <TouchableOpacity style={styles.locationButton} onPress={showLocationModal} activeOpacity={0.7}>
              <Ionicons name="location-outline" size={18} color={colors.text} />
              <Text style={styles.locationFlag}>{selectedLocation.flag}</Text>
              <Text style={styles.location}>{selectedLocation.name}</Text>
            </TouchableOpacity>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 15 }}>
              <View style={{ alignItems: "flex-end", position: "relative" }}>
                {/* Wishlist badge */}
                {user && wishlistCount > 0 && (
                  <View style={styles.wishlistBadge}>
                    <Text style={styles.wishlistNumber}>{wishlistCount}</Text>
                  </View>
                )}
                <TouchableOpacity onPress={handleWishlistPress}>
                  <Fontisto name="heart" size={24} color={colors.heartColor} />
                </TouchableOpacity>
              </View>
              <ThemeToggle />
            </View>
          </View>
        </View>

        {/* Welcome Section */}
        <Welcome />

        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.searchBar, { backgroundColor: colors.searchBackground }]}>
            <Ionicons name="search" size={20} color={colors.gray2} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Search furniture, rooms, or styles..."
              placeholderTextColor={colors.gray2}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={() => router.push("/search")}
            />
          </View>
        </View>

        {/* Carousel - Moved up between search and products */}
        <View style={styles.carouselContainer}>
          <Carousel />
        </View>

        {/* Products Section Header */}
        <View style={styles.productSection}>
          <Headings 
            showVerticalView={showVerticalView}
            onToggleView={handleToggleView}
          />
          
          {/* Categories */}
          <Categories 
            selectedCategory={selectedCategory}
            onCategorySelect={handleCategorySelect}
          />
          
        </View>

        {/* Featured Products - Show 6 products */}
        <View style={{ paddingHorizontal: 20, paddingTop: 10 }}>
          <View style={styles.featuredProductsHeader}>
            <Text style={[styles.featuredProductsTitle, { color: colors.text }]}>Featured Products</Text>
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => router.push("/all-products")}
            >
              <Text style={[styles.viewAllText, { color: colors.primary }]}>View All</Text>
              <Ionicons name="arrow-forward" size={16} color={colors.primary} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.featuredProductsGrid}>
            {productsLoading ? (
              // Loading state
              Array.from({ length: 6 }).map((_, index) => (
                <View key={index} style={[styles.featuredProductCard, { backgroundColor: colors.cardBackground }]}>
                  <View style={[styles.featuredProductImage, { backgroundColor: colors.gray2 }]} />
                  <View style={styles.featuredProductInfo}>
                    <View style={[styles.loadingText, { backgroundColor: colors.gray2, height: 16, marginBottom: 5 }]} />
                    <View style={[styles.loadingText, { backgroundColor: colors.gray2, height: 14, width: '60%' }]} />
                  </View>
                </View>
              ))
            ) : data && data.length > 0 ? (
              data.slice(0, 6).map((item, index) => (
                <TouchableOpacity
                  key={item._id}
                  style={[styles.featuredProductCard, { backgroundColor: colors.cardBackground }]}
                  onPress={() => router.push(`/product-details/${item._id}`)}
                >
                  <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.featuredProductImage}
                    resizeMode="cover"
                  />
                  <View style={styles.featuredProductInfo}>
                    <Text style={[styles.featuredProductTitle, { color: colors.text }]} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={[styles.featuredProductPrice, { color: colors.price || colors.accent || "#3DD598" }]}>
                      ${item.price?.toLocaleString()}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Text style={[styles.emptyText, { color: colors.text }]}>No products available</Text>
              </View>
            )}
          </View>
        </View>

        {/* Why Choose DecorMate Section - Moved to bottom */}
        <View style={[styles.featuresSection, { backgroundColor: colors.background }]}>
          <Text style={[styles.featuresTitle, { color: colors.text }]}>Why Choose DecorMate?</Text>
          <View style={styles.featuresGrid}>
            <View style={[styles.featureCard, { backgroundColor: colors.cardBackground }]}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primary }]}>
                <Ionicons name="cube-outline" size={24} color={colors.white} />
              </View>
              <Text style={[styles.featureTitle, { color: colors.text }]}>AR Try-On</Text>
              <Text style={[styles.featureSubtitle, { color: colors.gray2 }]}>See how furniture looks in your space</Text>
            </View>
            <View style={[styles.featureCard, { backgroundColor: colors.cardBackground }]}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primary }]}>
                <Ionicons name="shield-checkmark-outline" size={24} color={colors.white} />
              </View>
              <Text style={[styles.featureTitle, { color: colors.text }]}>Quality Guaranteed</Text>
              <Text style={[styles.featureSubtitle, { color: colors.gray2 }]}>Premium materials and craftsmanship</Text>
            </View>
            <View style={[styles.featureCard, { backgroundColor: colors.cardBackground }]}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primary }]}>
                <Ionicons name="star-outline" size={24} color={colors.white} />
              </View>
              <Text style={[styles.featureTitle, { color: colors.text }]}>Premium Quality</Text>
              <Text style={[styles.featureSubtitle, { color: colors.gray2 }]}>Carefully curated</Text>
            </View>
            <View style={[styles.featureCard, { backgroundColor: colors.cardBackground }]}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primary }]}>
                <Ionicons name="chatbubble-outline" size={24} color={colors.white} />
              </View>
              <Text style={[styles.featureTitle, { color: colors.text }]}>24/7 Support</Text>
              <Text style={[styles.featureSubtitle, { color: colors.gray2 }]}>Expert furniture consultation</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Location Selection Modal */}
      <Modal
        transparent={true}
        visible={locationModalVisible}
        animationType="none"
        statusBarTranslucent={true}
        onRequestClose={hideLocationModal}
      >
        <View style={{ flex: 1 }}>
          <Animated.View style={[styles.modalBackdrop, { opacity: backdropOpacity }]} onTouchEnd={hideLocationModal} />
          <Animated.View style={[styles.modalContainer, { transform: [{ translateY: modalTranslateY }] }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Your Location</Text>
              <TouchableOpacity style={styles.closeButton} onPress={hideLocationModal}>
                <Ionicons name="close" size={24} color={theme === "dark" ? colors.lightWhite : colors.text} />
              </TouchableOpacity>
            </View>

            {/* Update the search input to be more dark mode friendly */}
            <View style={styles.searchContainer}>
              <View style={styles.searchInputContainer}>
                <Feather name="search" size={18} color={colors.muted} />
                <TextInput
                  ref={searchInputRef}
                  style={styles.searchInput}
                  placeholder="Search countries..."
                  placeholderTextColor={colors.muted}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  returnKeyType="search"
                  clearButtonMode="while-editing"
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery("")}>
                    <Feather name="x" size={18} color={colors.muted} />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {filteredCountries.length === 0 ? (
              <View style={styles.emptyResults}>
                <Text style={styles.emptyResultsText}>No countries found matching "{searchQuery}"</Text>
              </View>
            ) : (
              <FlatList
                data={filteredCountries}
                keyExtractor={(item) => item.id}
                initialNumToRender={20}
                maxToRenderPerBatch={20}
                windowSize={10}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.locationItem, selectedLocation.id === item.id && styles.locationItemSelected]}
                    onPress={() => handleLocationSelect(item)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.locationItemFlag}>{item.flag}</Text>
                    <Text style={styles.locationItemName}>{item.name}</Text>
                    {selectedLocation.id === item.id && (
                      <Ionicons name="checkmark-circle" size={22} color={colors.primary} style={styles.checkIcon} />
                    )}
                  </TouchableOpacity>
                )}
              />
            )}
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

export default Home
