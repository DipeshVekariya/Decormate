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
import { getWishlist, addToWishlist, removeFromWishlist, API_BASE_URL } from "../../utils/api"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { WISHLIST_ITEM_CHANGED_EVENT } from "../components/products/ProductCardView"
import TryWithARButton from "../components/TryWithARButton"
import { saveARReturnContext } from "../../utils/arReturnContext"
import { getPreviousPath } from "../../utils/navigationHistory"
// Cache key for wishlist items
const WISHLIST_ITEMS_CACHE = "wishlist_items_cache"

const ProductDetailsScreen = () => {
  const params = useLocalSearchParams()
  const productId = params.id // Changed from productId to id for dynamic route
  const { colors, theme } = useTheme()
  const { user } = useAuth()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [isWishlistLoading, setIsWishlistLoading] = useState(false)
  const { width, height } = useWindowDimensions()
  const pathname = usePathname()
  const productPathId = product?._id ?? productId

  // Define theme-specific colors
  // Use colors.price (accent color #3DD598) for price
  const themeColor = colors.price || colors.accent || "#3DD598"
  const borderColor = theme === "dark" ? "#21AF85" : "#1D4E4F"

  // Calculate image dimensions based on screen size
  const getImageDimensions = () => {
    const isLandscape = width > height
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
        // Use the API_BASE_URL from config
        const response = await fetch(`${API_BASE_URL}/products/${productId}`)

        if (!response.ok) {
          throw new Error(`Failed to fetch product: ${response.status}`)
        }

        const data = await response.json()
        console.log("Product data loaded:", data)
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

  // Check if product is in wishlist
  useEffect(() => {
    if (user && product) {
      checkWishlistStatus()
    }
  }, [user, product])

  const checkWishlistStatus = async () => {
    if (!user || !product) return

    try {
      setIsWishlistLoading(true)
      const wishlistItems = await getWishlist(user.uid)
      const isInList = wishlistItems.some((item) => item._id === product._id)
      setIsInWishlist(isInList)
    } catch (error) {
      console.error("Error checking wishlist status:", error)
    } finally {
      setIsWishlistLoading(false)
    }
  }

  const toggleWishlist = async () => {
    if (!user) {
      Alert.alert("Sign In Required", "Please sign in to add items to your wishlist")
      return
    }

    if (actionLoading) return

    try {
      setActionLoading(true)
      if (isInWishlist) {
        await removeFromWishlist(user.uid, product._id)
        setIsInWishlist(false)
        Alert.alert("Success", "Removed from wishlist")
      } else {
        await addToWishlist(user.uid, product._id)
        setIsInWishlist(true)
        Alert.alert("Success", "Added to wishlist")
      }
      DeviceEventEmitter.emit(WISHLIST_UPDATED_EVENT)
      DeviceEventEmitter.emit(WISHLIST_ITEM_CHANGED_EVENT, { productId: product._id, isInWishlist: !isInWishlist })
    } catch (error) {
      console.error("Error toggling wishlist:", error)
      Alert.alert("Error", "Failed to update wishlist")
    } finally {
      setActionLoading(false)
    }
  }

  const prepareReturnNavigation = useCallback(async () => {
    if (!productPathId) {
      return
    }

    const referrerPath = getPreviousPath()
    const productPath = pathname ?? `/product-details/${productPathId}`

    await saveARReturnContext({
      referrerPath,
      productPath,
      timestamp: Date.now(),
    })
  }, [pathname, productPathId])

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColor} />
          <Text style={[styles.loadingText, { color: colors.text }]}>Loading product details...</Text>
        </View>
      </SafeAreaView>
    )
  }

  if (error || !product) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Product Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={colors.text} />
          <Text style={[styles.errorText, { color: colors.text }]}>{error || "Product not found"}</Text>
          <TouchableOpacity style={[styles.retryButton, { backgroundColor: themeColor }]} onPress={() => router.back()}>
            <Text style={styles.retryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  const imageDimensions = getImageDimensions()

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Product Details</Text>
        <TouchableOpacity onPress={toggleWishlist} style={styles.wishlistButton} disabled={actionLoading}>
          <Ionicons 
            name={isInWishlist ? "heart" : "heart-outline"} 
            size={24} 
            color={isInWishlist ? themeColor : colors.text} 
          />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.imageUrl }}
            style={[styles.productImage, imageDimensions]}
            resizeMode="contain"
          />
        </View>

        {/* Product Info */}
        <View style={[styles.infoContainer, { backgroundColor: colors.cardBackground }]}>
          <Text style={[styles.productTitle, { color: colors.text }]}>{product.title}</Text>
          
          <View style={styles.priceContainer}>
            <Text style={[styles.price, { color: colors.price || "#3DD598" }]}>${product.price?.toLocaleString()}</Text>
            {product.supplier && (
              <Text style={[styles.supplier, { color: colors.text }]}>by {product.supplier}</Text>
            )}
          </View>

          {product.category && (
            <View style={styles.categoryContainer}>
              <MaterialCommunityIcons name="tag" size={18} color={themeColor} />
              <Text style={[styles.category, { color: colors.text }]}>{product.category}</Text>
            </View>
          )}

          {product.description && (
            <View style={styles.descriptionContainer}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Description</Text>
              <Text style={[styles.description, { color: colors.text }]}>{product.description}</Text>
            </View>
          )}

          {product.dimensions && (
            <View style={styles.specificationsContainer}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Dimensions</Text>
              <Text style={[styles.specifications, { color: colors.text }]}>
                {product.dimensions.width}W x {product.dimensions.depth}D x {product.dimensions.height}H
              </Text>
            </View>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom AR Button */}
      <View style={[styles.bottomActions, { backgroundColor: colors.cardBackground, borderTopColor: borderColor }]}>
        <TryWithARButton
          itemId={product?._id}
          color={product?.color}
          style={[styles.arButton, { backgroundColor: themeColor }]}
          textStyle={styles.arButtonText}
          iconSize={28}
          onBeforeOpen={prepareReturnNavigation}
        />
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: SIZES.large,
    fontWeight: "bold",
  },
  wishlistButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SIZES.large,
  },
  productImage: {
    borderRadius: SIZES.medium,
  },
  infoContainer: {
    padding: SIZES.large,
    marginTop: SIZES.small,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  productTitle: {
    fontSize: SIZES.xLarge,
    fontWeight: "bold",
    marginBottom: SIZES.small,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SIZES.medium,
  },
  price: {
    fontSize: 28,
    fontWeight: "bold",
  },
  supplier: {
    fontSize: SIZES.medium,
    opacity: 0.7,
  },
  categoryContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SIZES.large,
  },
  category: {
    fontSize: SIZES.medium,
    marginLeft: SIZES.small,
  },
  descriptionContainer: {
    marginBottom: SIZES.large,
  },
  sectionTitle: {
    fontSize: SIZES.large,
    fontWeight: "bold",
    marginBottom: SIZES.small,
  },
  description: {
    fontSize: SIZES.medium,
    lineHeight: 24,
  },
  specificationsContainer: {
    marginBottom: SIZES.large,
  },
  specifications: {
    fontSize: SIZES.medium,
  },
  bottomActions: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: SIZES.medium,
    borderTopWidth: 1,
  },
  arButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SIZES.large,
    borderRadius: SIZES.medium,
    gap: SIZES.medium,
    ...SHADOWS.medium,
  },
  arButtonText: {
    color: "#FFF",
    fontSize: SIZES.large,
    fontWeight: "bold",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: SIZES.medium,
    fontSize: SIZES.medium,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SIZES.large,
  },
  errorText: {
    fontSize: SIZES.large,
    textAlign: "center",
    marginVertical: SIZES.large,
  },
  retryButton: {
    paddingHorizontal: SIZES.xLarge,
    paddingVertical: SIZES.medium,
    borderRadius: SIZES.medium,
  },
  retryButtonText: {
    color: "#FFF",
    fontSize: SIZES.medium,
    fontWeight: "bold",
  },
})

export default ProductDetailsScreen

