"use client"

import { useState, useEffect, useCallback } from "react"
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, SafeAreaView, ActivityIndicator, Alert, useWindowDimensions, Platform } from "react-native"
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons"
import { SIZES, SHADOWS } from "../constants"
import { router, useLocalSearchParams, usePathname } from "expo-router"
import { useTheme } from "../../context/themeContext"
import { useAuth } from "../../context/authContext"
import { DeviceEventEmitter } from "react-native"
import { WISHLIST_UPDATED_EVENT } from "../screens/Home"
import { getWishlist, addToWishlist, removeFromWishlist } from "../../utils/api"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { WISHLIST_ITEM_CHANGED_EVENT } from "../components/products/ProductCardView"
import TryWithARButton from "../components/TryWithARButton"
import { saveARReturnContext } from "../../utils/arReturnContext"
import { getPreviousPath } from "../../utils/navigationHistory"
// Cache key for wishlist items
const WISHLIST_ITEMS_CACHE = "wishlist_items_cache"

const ProductDetails = () => {
  const params = useLocalSearchParams()
  const productId = params.productId
  const { colors, theme } = useTheme()
  const { user } = useAuth()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [isWishlistLoading, setIsWishlistLoading] = useState(false)
  const { width, height } = useWindowDimensions()
  // Define theme-specific colors
  const themeColor = theme === "dark" ? "#21AF85" : "#1D4E4F"
  const pathname = usePathname()
  const borderColor = theme === "dark" ? "#21AF85" : "#1D4E4F"

  // Calculate image dimensions based on screen size
  const getImageDimensions = () => {
    const isLandscape = width > height

    // Calculate maximum dimensions based on screen size
    // Use a percentage of screen width, but cap the height
    const maxWidth = isLandscape ? width * 0.45 : width * 0.8
    const maxHeight = isLandscape ? height * 0.45 : height * 0.3

    return {
      width: maxWidth,
      height: maxHeight,
    }
  }

  // Fetch product data when component mounts
  useEffect(() => {
    const fetchProductData = async () => {
      if (!productId) {
        setError("Product ID is missing")
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        // Use the same API endpoint as in other components
        const response = await fetch(`http://10.0.0.225:3000/api/products/${productId}`)

        if (!response.ok) {
          throw new Error(`Failed to fetch product: ${response.status}`)
        }

        const data = await response.json()
        setProduct(data)
        setLoading(false)
      } catch (err) {
        console.error("Error fetching product:", err)
        setError("Failed to load product details")
        setLoading(false)
      }
    }

    fetchProductData()
  }, [productId])

  // Check if product is in wishlist when component mounts or user changes
  useEffect(() => {
    if (user && product) {
      checkWishlistStatus()
    }
  }, [user, product])

  // Check if product is in user's wishlist
  const checkWishlistStatus = async () => {
    if (!user || !product) return

    try {
      // First check cache
      const cachedItemsStr = await AsyncStorage.getItem(`${WISHLIST_ITEMS_CACHE}_${user.uid}`)
      if (cachedItemsStr) {
        const { items, timestamp } = JSON.parse(cachedItemsStr)
        // Use cached data if it's less than 5 minutes old
        if (Date.now() - timestamp < 5 * 60 * 1000) {
          const isInList = items.some((id) => id === product._id)
          setIsInWishlist(isInList)
          return
        }
      }

      // If no valid cache, fetch from API
      const wishlistItems = await getWishlist(user.uid)
      const isInList = wishlistItems.some((wishlistItem) => wishlistItem._id === product._id)
      setIsInWishlist(isInList)

      // Cache the wishlist item IDs
      const itemIds = wishlistItems.map((item) => item._id)
      await AsyncStorage.setItem(
        `${WISHLIST_ITEMS_CACHE}_${user.uid}`,
        JSON.stringify({ items: itemIds, timestamp: Date.now() }),
      )
    } catch (error) {
      console.error("Error checking wishlist status:", error)
      setIsInWishlist(false)
    }
  }

  // Handle adding to wishlist
  const handleAddToWishlist = async () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to add items to your wishlist", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/login") },
      ])
      return
    }

    if (isWishlistLoading || !product) return
    setIsWishlistLoading(true)

    try {
      await addToWishlist(user.uid, product._id)

      // Update local state
      setIsInWishlist(true)

      // Invalidate caches
      await AsyncStorage.removeItem(`${WISHLIST_ITEMS_CACHE}_${user.uid}`)

      // Get updated wishlist count
      const wishlistItems = await getWishlist(user.uid)
      const count = wishlistItems.length || 0

      // Emit event to update wishlist count in Home screen with the count
      DeviceEventEmitter.emit(WISHLIST_UPDATED_EVENT, { count })

      // Emit event to update other components showing this product
      DeviceEventEmitter.emit(WISHLIST_ITEM_CHANGED_EVENT, {
        productId: product._id,
        isInWishlist: true,
      })
    } catch (error) {
      console.error("Error adding to wishlist:", error)
    } finally {
      setIsWishlistLoading(false)
    }
  }

  // Handle removing from wishlist
  const handleRemoveFromWishlist = async () => {
    if (isWishlistLoading || !product) return
    setIsWishlistLoading(true)

    try {
      await removeFromWishlist(user.uid, product._id)

      // Update local state
      setIsInWishlist(false)

      // Invalidate caches
      await AsyncStorage.removeItem(`${WISHLIST_ITEMS_CACHE}_${user.uid}`)

      // Get updated wishlist count
      const wishlistItems = await getWishlist(user.uid)
      const count = wishlistItems.length || 0

      // Emit event to update wishlist count in Home screen with the count
      DeviceEventEmitter.emit(WISHLIST_UPDATED_EVENT, { count })

      // Emit event to update other components showing this product
      DeviceEventEmitter.emit(WISHLIST_ITEM_CHANGED_EVENT, {
        productId: product._id,
        isInWishlist: false,
      })
    } catch (error) {
      console.error("Error removing from wishlist:", error)
    } finally {
      setIsWishlistLoading(false)
    }
  }

  // Toggle wishlist status
  const toggleWishlist = () => {
    if (isInWishlist) {
      handleRemoveFromWishlist()
    } else {
      handleAddToWishlist()
    }
  }

  const imageDimensions = getImageDimensions()

  const productIdentifier = product?._id

  const prepareReturnNavigation = useCallback(async () => {
    if (!productIdentifier) {
      return
    }

    const referrerPath = getPreviousPath()
    const productPath = pathname ?? `/product-details/${productIdentifier}`

    await saveARReturnContext({
      referrerPath,
      productPath,
      timestamp: Date.now(),
    })
  }, [pathname, productIdentifier])

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: SIZES.medium,
      paddingTop: Platform.OS === "ios" ? SIZES.small : SIZES.large,
      paddingBottom: SIZES.small,
      backgroundColor: themeColor,
      borderBottomLeftRadius: SIZES.medium,
      borderBottomRightRadius: SIZES.medium,
      ...SHADOWS.medium,
    },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: "rgba(255, 255, 255, 0.2)",
      alignItems: "center",
      justifyContent: "center",
    },
    headerTitle: {
      fontFamily: "bold",
      fontSize: SIZES.medium,
      color: "#FFFFFF",
      maxWidth: "70%",
      textAlign: "center",
    },
    heartBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: "rgba(255, 255, 255, 0.2)",
      alignItems: "center",
      justifyContent: "center",
    },
    contentContainer: {
      padding: SIZES.medium,
      paddingBottom: SIZES.xxLarge,
    },
    imageContainer: {
      alignItems: "center",
      justifyContent: "center",
      marginVertical: SIZES.medium,
      borderRadius: SIZES.medium,
      overflow: "hidden",
      backgroundColor: theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.02)",
      borderWidth: 3,
      borderColor: borderColor,
      alignSelf: "center",
      width: width * 0.9,
      padding: SIZES.medium,
      ...SHADOWS.medium,
    },
    image: {
      resizeMode: "contain",
      borderRadius: SIZES.small,
    },
    details: {
      marginTop: SIZES.large,
    },
    titleContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    title: {
      fontFamily: "bold",
      fontSize: SIZES.large,
      color: colors.text,
      flex: 1,
      marginRight: SIZES.small,
    },
    supplierContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: SIZES.small,
    },
    supplierIcon: {
      marginRight: SIZES.small / 2,
    },
    supplier: {
      fontFamily: "regular",
      fontSize: SIZES.medium - 2,
      color: colors.gray,
    },
    priceContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: SIZES.medium,
      backgroundColor: theme === "dark" ? "rgba(33, 175, 133, 0.1)" : "rgba(29, 78, 79, 0.05)",
      paddingHorizontal: SIZES.medium,
      paddingVertical: SIZES.small,
      borderRadius: SIZES.small,
      alignSelf: "flex-start",
      borderWidth: 1,
      borderColor: theme === "dark" ? "rgba(33, 175, 133, 0.3)" : "rgba(29, 78, 79, 0.2)",
    },
    divider: {
      height: 1,
      backgroundColor: theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
      marginVertical: SIZES.medium,
    },
    sectionTitle: {
      fontFamily: "bold",
      fontSize: SIZES.medium,
      color: colors.text,
      marginBottom: SIZES.small,
    },
    description: {
      fontFamily: "regular",
      fontSize: SIZES.medium - 1,
      color: colors.text,
      lineHeight: 22,
    },
    arButton: {
      backgroundColor: themeColor,
      borderRadius: SIZES.medium,
      padding: SIZES.medium,
      alignItems: "center",
      marginTop: SIZES.large,
      marginBottom: SIZES.medium,
      flexDirection: "row",
      justifyContent: "center",
      ...SHADOWS.medium,
    },
    arButtonText: {
      fontFamily: "bold",
      fontSize: SIZES.medium,
      color: "#FFFFFF",
      marginLeft: SIZES.small,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: SIZES.large,
    },
    loadingText: {
      color: colors.text,
      marginTop: SIZES.medium,
      fontFamily: "medium",
      textAlign: "center",
    },
    errorContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: SIZES.large,
    },
    errorIcon: {
      marginBottom: SIZES.medium,
    },
    errorText: {
      color: theme === "dark" ? "#FF6B6B" : "#FF3B30",
      textAlign: "center",
      marginTop: SIZES.small,
      fontFamily: "medium",
      fontSize: SIZES.medium,
      marginBottom: SIZES.large,
    },
    homeButton: {
      backgroundColor: themeColor,
      borderRadius: SIZES.medium,
      padding: SIZES.medium,
      alignItems: "center",
      marginTop: SIZES.medium,
      flexDirection: "row",
      justifyContent: "center",
      ...SHADOWS.medium,
    },
    homeButtonText: {
      fontFamily: "bold",
      fontSize: SIZES.medium,
      color: "#FFFFFF",
      marginLeft: SIZES.small,
    },
    infoCard: {
      backgroundColor: theme === "dark" ? "rgba(33, 175, 133, 0.08)" : "rgba(29, 78, 79, 0.04)",
      borderRadius: SIZES.medium,
      padding: SIZES.medium,
      marginTop: SIZES.medium,
      borderWidth: 1,
      borderColor: theme === "dark" ? "rgba(33, 175, 133, 0.2)" : "rgba(29, 78, 79, 0.1)",
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: SIZES.small,
    },
    infoIcon: {
      marginRight: SIZES.small,
      width: 24,
      alignItems: "center",
    },
    infoText: {
      fontFamily: "regular",
      fontSize: SIZES.small + 2,
      color: colors.text,
      flex: 1,
    },
  })

  // Show loading indicator while fetching data
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Product Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColor} />
          <Text style={styles.loadingText}>Loading product details...</Text>
        </View>
      </SafeAreaView>
    )
  }

  // Show error message if fetch failed
  if (error || !product) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Product Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={60}
            color={theme === "dark" ? "#FF6B6B" : "#FF3B30"}
            style={styles.errorIcon}
          />
          <Text style={styles.errorText}>{error || "Product not found"}</Text>
          <TouchableOpacity style={styles.homeButton} onPress={() => router.push("/")} activeOpacity={0.7}>
            <Ionicons name="home-outline" size={20} color="#FFFFFF" />
            <Text style={styles.homeButtonText}>Go to Home</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {product.title}
        </Text>
        <TouchableOpacity style={styles.heartBtn} onPress={toggleWishlist} disabled={isWishlistLoading}>
          <Ionicons name={isInWishlist ? "heart" : "heart-outline"} size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentContainer}>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.imageUrl }}
            style={[
              styles.image,
              imageDimensions,
              { aspectRatio: 1 }, // Maintain aspect ratio
            ]}
          />
        </View>

        <View style={styles.details}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>{product.title}</Text>
          </View>

          <View style={styles.supplierContainer}>
            <Ionicons name="business-outline" size={16} color={colors.gray} style={styles.supplierIcon} />
            <Text style={styles.supplier}>{product.supplier}</Text>
          </View>

          <View style={styles.priceContainer}>
            <Ionicons name="pricetag-outline" size={18} color={themeColor} style={styles.priceIcon} />
            <Text style={styles.price}>${product.price}</Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>
            {product.description ||
              "No description available for this product. Please check back later for updates or contact customer service for more information."}
          </Text>

          {/* Additional features info card */}
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <MaterialCommunityIcons name="augmented-reality" size={18} color={themeColor} />
              </View>
              <Text style={styles.infoText}>Try this product in your space with our AR feature</Text>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="bulb-outline" size={18} color={themeColor} />
              </View>
              <Text style={styles.infoText}>Get AI-powered design suggestions for this item</Text>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="heart-outline" size={18} color={themeColor} />
              </View>
              <Text style={styles.infoText}>Save to favorites for easy access later</Text>
            </View>
          </View>

          <TryWithARButton
            itemId={product?._id}
            color={product?.color}
            style={styles.arButton}
            textStyle={styles.arButtonText}
            iconName="augmented-reality"
            onBeforeOpen={prepareReturnNavigation}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default ProductDetails
