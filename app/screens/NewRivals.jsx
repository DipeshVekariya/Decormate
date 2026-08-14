"use client"

import { useState, useEffect, useCallback } from "react"
import {
  View,
  Text,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Dimensions,
} from "react-native"
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons"
import { SIZES, SHADOWS } from "../constants"
import { useNavigation } from "@react-navigation/native"
import { useAuth } from "../../context/authContext"
import { DeviceEventEmitter } from "react-native"
import { WISHLIST_UPDATED_EVENT } from "./Home"
import { router } from "expo-router"
import { useFocusEffect } from "@react-navigation/native"
import { getWishlist, removeFromWishlist, addToCart } from "../../utils/DekorApi"
import { useTheme } from "../../context/themeContext"

const { width } = Dimensions.get("window")

const Wishlist = () => {
  const navigation = useNavigation()
  const { user } = useAuth()
  const { colors, theme } = useTheme()
  const [wishlistItems, setWishlistItems] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [actionItemId, setActionItemId] = useState(null)
  const [actionType, setActionType] = useState(null)

  // Define theme-specific colors
  const themeColor = theme === "dark" ? "#21AF85" : "#1D4E4F"

  // Fetch wishlist items
  const fetchWishlistItems = useCallback(async () => {
    if (!user) {
      setWishlistItems([])
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      const items = await getWishlist(user.uid)
      setWishlistItems(items)
    } catch (error) {
      console.error("Error fetching wishlist:", error)
      Alert.alert("Error", "Failed to load wishlist items")
      setWishlistItems([])
    } finally {
      setIsLoading(false)
    }
  }, [user])

  // Fetch wishlist when component mounts or user changes
  useEffect(() => {
    fetchWishlistItems()
  }, [fetchWishlistItems])

  // Refresh wishlist when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchWishlistItems()
    }, [fetchWishlistItems]),
  )

  // Remove item from wishlist
  const handleRemoveFromWishlist = async (productId) => {
    if (actionLoading) return
    setActionLoading(true)
    setActionItemId(productId)
    setActionType("remove")

    try {
      await removeFromWishlist(user.uid, productId)

      // Update local state
      setWishlistItems(wishlistItems.filter((item) => item._id !== productId))

      // Emit event to update wishlist count in Home screen
      DeviceEventEmitter.emit(WISHLIST_UPDATED_EVENT)

      Alert.alert("Success", "Product removed from wishlist")
    } catch (error) {
      console.error("Error removing from wishlist:", error)
      Alert.alert("Error", "Failed to remove product from wishlist")
    } finally {
      setActionLoading(false)
      setActionItemId(null)
      setActionType(null)
    }
  }

  // Add to cart
  const handleAddToCart = async (productId) => {
    if (actionLoading) return
    setActionLoading(true)
    setActionItemId(productId)
    setActionType("cart")

    try {
      await addToCart(user.uid, productId, 1)
      Alert.alert("Success", "Product added to cart")
    } catch (error) {
      console.error("Error adding to cart:", error)
      Alert.alert("Error", "Failed to add product to cart")
    } finally {
      setActionLoading(false)
      setActionItemId(null)
      setActionType(null)
    }
  }

  // Navigate to product details
  const navigateToProductDetails = (productId) => {
    router.push({
      pathname: "/screens/ProductDetails",
      params: { productId },
    })
  }

  // Render empty wishlist
  const renderEmptyWishlist = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <Ionicons name="heart" size={80} color={themeColor} style={{ opacity: 0.5 }} />
        <Ionicons name="close" size={40} color={colors.text} style={styles.emptyIconOverlay} />
      </View>
      <Text style={[styles.emptyText, { color: colors.text }]}>Your wishlist is empty</Text>
      <Text style={[styles.emptySubText, { color: colors.gray }]}>Start adding items you love to your wishlist</Text>
      <TouchableOpacity
        style={[styles.browseButton, { backgroundColor: themeColor }]}
        onPress={() => router.push("/DecorMate")}
        activeOpacity={0.7}
      >
        <Text style={styles.browseButtonText}>Browse Products</Text>
      </TouchableOpacity>
    </View>
  )

  // Render wishlist item
  const renderWishlistItem = ({ item }) => (
    <View
      style={[
        styles.itemContainer,
        {
          backgroundColor: colors.cardBackground,
          borderColor: theme === "dark" ? "rgba(33, 175, 133, 0.3)" : "rgba(29, 78, 79, 0.15)",
        },
      ]}
    >
      <TouchableOpacity
        style={styles.itemImageContainer}
        onPress={() => navigateToProductDetails(item._id)}
        activeOpacity={0.7}
      >
        <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
      </TouchableOpacity>

      <View style={styles.itemDetails}>
        <TouchableOpacity onPress={() => navigateToProductDetails(item._id)} activeOpacity={0.7}>
          <Text style={[styles.itemTitle, { color: colors.text }]} numberOfLines={1}>
            {item.title}
          </Text>
          <View style={styles.supplierContainer}>
            <Ionicons name="business-outline" size={14} color={colors.gray} style={{ marginRight: 4 }} />
            <Text style={[styles.itemSupplier, { color: colors.gray }]}>{item.supplier}</Text>
          </View>
          <View style={styles.priceContainer}>
            <Ionicons name="pricetag-outline" size={16} color={colors.price || colors.accent || "#3DD598"} style={{ marginRight: 4 }} />
            <Text style={[styles.itemPrice, { color: colors.price || colors.accent || "#3DD598" }]}>${item.price}</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.itemActions}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            {
              backgroundColor: theme === "dark" ? "rgba(255, 59, 48, 0.2)" : "rgba(255, 59, 48, 0.1)",
              borderColor: theme === "dark" ? "rgba(255, 59, 48, 0.3)" : "rgba(255, 59, 48, 0.2)",
            },
          ]}
          onPress={() => handleRemoveFromWishlist(item._id)}
          disabled={actionLoading && actionItemId === item._id && actionType === "remove"}
          activeOpacity={0.7}
        >
          {actionLoading && actionItemId === item._id && actionType === "remove" ? (
            <ActivityIndicator size="small" color={theme === "dark" ? "#FF6B6B" : "#FF3B30"} />
          ) : (
            <Ionicons name="trash-outline" size={20} color={theme === "dark" ? "#FF6B6B" : "#FF3B30"} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            {
              backgroundColor: themeColor,
              borderColor: themeColor,
              marginTop: 8,
            },
          ]}
          onPress={() => handleAddToCart(item._id)}
          disabled={actionLoading && actionItemId === item._id && actionType === "cart"}
          activeOpacity={0.7}
        >
          {actionLoading && actionItemId === item._id && actionType === "cart" ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Ionicons name="cart-outline" size={20} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  )

  // Styles
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: SIZES.medium,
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
      fontSize: SIZES.large,
      fontFamily: "bold",
      color: "#FFFFFF",
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    listContainer: {
      padding: SIZES.medium,
      paddingBottom: 100,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: SIZES.large,
      minHeight: 400,
    },
    emptyIconContainer: {
      position: "relative",
      width: 120,
      height: 120,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: SIZES.large,
    },
    emptyIconOverlay: {
      position: "absolute",
      bottom: 10,
      right: 10,
    },
    emptyImage: {
      width: 200,
      height: 200,
      marginBottom: SIZES.large,
    },
    emptyText: {
      fontSize: SIZES.large,
      fontFamily: "bold",
      marginBottom: SIZES.small,
    },
    emptySubText: {
      fontSize: SIZES.medium,
      fontFamily: "regular",
      textAlign: "center",
      marginBottom: SIZES.large,
      paddingHorizontal: SIZES.large,
    },
    browseButton: {
      paddingHorizontal: SIZES.large,
      paddingVertical: SIZES.medium,
      borderRadius: SIZES.medium,
      ...SHADOWS.small,
    },
    browseButtonText: {
      color: "#FFFFFF",
      fontSize: SIZES.medium,
      fontFamily: "bold",
    },
    loginText: {
      fontSize: SIZES.large,
      fontFamily: "medium",
      color: colors.text,
      marginBottom: SIZES.large,
      textAlign: "center",
    },
    loginButton: {
      backgroundColor: themeColor,
      paddingHorizontal: SIZES.large,
      paddingVertical: SIZES.medium,
      borderRadius: SIZES.medium,
      ...SHADOWS.small,
    },
    loginButtonText: {
      color: "#FFFFFF",
      fontSize: SIZES.medium,
      fontFamily: "bold",
    },
    itemContainer: {
      flexDirection: "row",
      borderRadius: SIZES.medium,
      padding: SIZES.medium,
      marginBottom: SIZES.medium,
      borderWidth: 1,
      ...SHADOWS.small,
    },
    itemImageContainer: {
      width: 90,
      height: 90,
      borderRadius: SIZES.small,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
    },
    itemImage: {
      width: "100%",
      height: "100%",
      resizeMode: "cover",
    },
    itemDetails: {
      flex: 1,
      marginLeft: SIZES.medium,
      justifyContent: "center",
    },
    itemTitle: {
      fontSize: SIZES.medium + 1,
      fontFamily: "bold",
      marginBottom: 6,
    },
    supplierContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 6,
    },
    priceContainer: {
      flexDirection: "row",
      alignItems: "center",
    },
    itemSupplier: {
      fontSize: SIZES.small + 2,
      fontFamily: "regular",
    },
    itemPrice: {
      fontSize: SIZES.medium + 1,
      fontFamily: "bold",
    },
    itemActions: {
      justifyContent: "center",
      alignItems: "center",
      paddingLeft: SIZES.small,
    },
    actionButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 1,
      ...SHADOWS.small,
    },
    notLoggedInContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: SIZES.large,
    },
    loginIcon: {
      marginBottom: SIZES.large,
    },
  })

  // Check if user is logged in
  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Wishlist</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.notLoggedInContainer}>
          <MaterialCommunityIcons name="account-lock-outline" size={80} color={themeColor} style={styles.loginIcon} />
          <Text style={styles.loginText}>Please login to view your wishlist</Text>
          <TouchableOpacity style={styles.loginButton} onPress={() => router.push("/login")} activeOpacity={0.7}>
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wishlist</Text>
        <View style={{ width: 40 }} />
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColor} />
          <Text style={[styles.emptyText, { color: colors.text, marginTop: SIZES.medium }]}>
            Loading your wishlist...
          </Text>
        </View>
      ) : (
        <FlatList
          data={wishlistItems}
          keyExtractor={(item) => item._id}
          renderItem={renderWishlistItem}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={renderEmptyWishlist}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  )
}

export default Wishlist

