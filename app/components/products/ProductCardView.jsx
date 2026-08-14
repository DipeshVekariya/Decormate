"use client"

import { useState, useEffect } from "react"
import { View, Text, TouchableOpacity, Image, StyleSheet, Alert } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { COLORS } from "../../constants/index"
import { router } from "expo-router"
import { useAuth } from "../../../context/authContext"
import { DeviceEventEmitter } from "react-native"
import { WISHLIST_UPDATED_EVENT, WISHLIST_ITEMS_CACHE, WISHLIST_ITEM_CHANGED_EVENT } from "../../constants/events"
import { getWishlist, addToWishlist, removeFromWishlist } from "../../../utils/api"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useTheme } from "../../../context/themeContext"

const ProductCardView = ({ item, containerWidth }) => {
  const { user } = useAuth()
  const { colors, theme } = useTheme()
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Check if product is in wishlist when component mounts
  useEffect(() => {
    if (user) {
      checkWishlistStatus()
    }
  }, [user])

  // Listen for wishlist item changes from other components
  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      WISHLIST_ITEM_CHANGED_EVENT,
      ({ productId, isInWishlist: newStatus }) => {
        if (productId === item._id) {
          console.log(`Received wishlist update for ${productId}: ${newStatus ? "added" : "removed"}`)
          setIsInWishlist(newStatus)
        }
      },
    )

    return () => subscription.remove()
  }, [item._id])

  // Check if product is in user's wishlist
  const checkWishlistStatus = async () => {
    if (!user) return

    try {
      // First check cache
      const cachedItemsStr = await AsyncStorage.getItem(`${WISHLIST_ITEMS_CACHE}_${user.uid}`)
      if (cachedItemsStr) {
        const { items, timestamp } = JSON.parse(cachedItemsStr)
        // Use cached data if it's less than 5 minutes old
        if (Date.now() - timestamp < 5 * 60 * 1000) {
          const isInList = items.some((id) => id === item._id)
          setIsInWishlist(isInList)
          return
        }
      }

      // If no valid cache, fetch from API
      const wishlistItems = await getWishlist(user.uid)
      const isInList = wishlistItems.some((wishlistItem) => wishlistItem._id === item._id)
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

    if (isLoading) return
    setIsLoading(true)

    try {
      await addToWishlist(user.uid, item._id)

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
        productId: item._id,
        isInWishlist: true,
      })
    } catch (error) {
      console.error("Error adding to wishlist:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Handle removing from wishlist
  const handleRemoveFromWishlist = async () => {
    if (isLoading) return
    setIsLoading(true)

    try {
      await removeFromWishlist(user.uid, item._id)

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
        productId: item._id,
        isInWishlist: false,
      })
    } catch (error) {
      console.error("Error removing from wishlist:", error)
    } finally {
      setIsLoading(false)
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

  // Define heart icon color based on theme and wishlist status
  const heartColor = isInWishlist ? COLORS.red : theme === "dark" ? "#21AF85" : "#1D4E4F"

  const styles = StyleSheet.create({
    container: {
      width: containerWidth || 182,
      height: 240,
      marginEnd: 22,
      borderRadius: 12,
      backgroundColor: colors.cardBackground,
      marginBottom: 10,
      borderWidth: theme === "dark" ? 1 : 0,
      borderColor: theme === "dark" ? "#333" : "transparent",
    },
    imageContainer: {
      flex: 1,
      width: "100%",
      marginTop: 5,
      overflow: "hidden",
    },
    image: {
      width: "100%",
      height: "100%",
      resizeMode: "contain",
    },
    details: {
      padding: 10,
    },
    title: {
      fontFamily: "bold",
      fontSize: 17,
      marginBottom: 2,
      color: colors.text,
    },
    supplier: {
      fontFamily: "regular",
      fontSize: 14,
      color: colors.gray,
    },
    price: {
      fontFamily: "bold",
      fontSize: 16,
      color: colors.price || colors.accent || "#3DD598",
    },
    addBtn: {
      position: "absolute",
      bottom: 10,
      right: 10,
      height: 36,
      width: 36,
      borderRadius: 18,
      backgroundColor: colors.cardBackground,
      alignItems: "center",
      justifyContent: "center",
      elevation: 2,
      borderWidth: theme === "dark" ? 1 : 0,
      borderColor: theme === "dark" ? "#333" : "transparent",
    },
  })

  // Navigation with defensive check
  const handleProductPress = () => {
    if (!item?._id) {
      console.error("Product ID is missing")
      return
    }
    router.push(`/product-details/${item._id}`)
  }

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handleProductPress}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: item.imageUrl }} style={styles.image} />
      </View>

      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.supplier} numberOfLines={1}>
          {item.supplier}
        </Text>
        <Text style={styles.price}>${item.price}</Text>
      </View>

      <TouchableOpacity style={styles.addBtn} onPress={toggleWishlist} disabled={isLoading}>
        <Ionicons name={isInWishlist ? "heart" : "heart-outline"} size={24} color={heartColor} />
      </TouchableOpacity>
    </TouchableOpacity>
  )
}

export default ProductCardView
