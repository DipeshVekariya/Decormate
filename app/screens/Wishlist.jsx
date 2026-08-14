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
  Animated,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { SHADOWS } from "../constants"
import { useNavigation } from "@react-navigation/native"
import { useAuth } from "../../context/authContext"
import { useTheme } from "../../context/themeContext"
import { DeviceEventEmitter } from "react-native"
import { WISHLIST_UPDATED_EVENT } from "./Home"
import { router } from "expo-router"
import { useFocusEffect } from "@react-navigation/native"
import { getWishlist, removeFromWishlist } from "../../utils/api"

const Wishlist = () => {
  const navigation = useNavigation()
  const { user } = useAuth()
  const { colors: themeColors, theme } = useTheme()
  const [wishlistItems, setWishlistItems] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [actionItemId, setActionItemId] = useState(null)
  const [fadeAnim] = useState(new Animated.Value(0))

  // Override colors based on theme
  const colors = {
    ...themeColors,
    primary: theme === "dark" ? "#21AF85" : "#1D4E4F",
    text: themeColors.text,
    background: themeColors.background,
    cardBackground: themeColors.cardBackground,
    border: theme === "dark" ? "#333" : "#E2E8F0",
    lightWhite: "#FFFFFF",
    gray: theme === "dark" ? "#9CA3AF" : "#6B7280",
    red: "#FF5252",
  }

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
      console.log("Fetched wishlist items:", items)
      setWishlistItems(items)

      // Fade in animation
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start()
    } catch (error) {
      console.error("Error fetching wishlist:", error)
      setWishlistItems([])
    } finally {
      setIsLoading(false)
    }
  }, [user, fadeAnim])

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

    try {
      await removeFromWishlist(user.uid, productId)

      // Update local state
      setWishlistItems(wishlistItems.filter((item) => item._id !== productId))

      // Emit event to update wishlist count in Home screen
      DeviceEventEmitter.emit(WISHLIST_UPDATED_EVENT)

    } catch (error) {
      console.error("Error removing from wishlist:", error)
    } finally {
      setActionLoading(false)
      setActionItemId(null)
    }
  }

  // Navigate to product details using consistent route
  const handleViewDetails = (productId) => {
    if (!productId) {
      console.error("Product ID is undefined")
      return
    }

    // Use consistent route matching other navigation points
    router.push(`/product-details/${productId}`)
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: 16,
      paddingVertical: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: colors.primary,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
      ...SHADOWS.medium,
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 20,
      backgroundColor: `${colors.lightWhite}20`,
    },
    headerTitle: {
      fontSize: 22,
      fontFamily: "bold",
      color: colors.lightWhite,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.background,
    },
    listContainer: {
      padding: 16,
      paddingBottom: 100,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: 20,
      backgroundColor: colors.background,
    },
    emptyImage: {
      width: 200,
      height: 200,
      marginBottom: 20,
      opacity: 0.8,
    },
    emptyText: {
      fontSize: 22,
      fontFamily: "bold",
      color: colors.text,
      marginBottom: 10,
    },
    emptySubText: {
      fontSize: 16,
      fontFamily: "regular",
      color: colors.gray,
      textAlign: "center",
      marginBottom: 30,
      maxWidth: "80%",
    },
    browseButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: 12,
      ...SHADOWS.small,
      flexDirection: "row",
      alignItems: "center",
    },
    browseButtonText: {
      color: colors.lightWhite,
      fontSize: 16,
      fontFamily: "medium",
      marginLeft: 8,
    },
    loginText: {
      fontSize: 20,
      fontFamily: "medium",
      color: colors.text,
      marginBottom: 30,
      textAlign: "center",
      maxWidth: "80%",
    },
    loginButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: 30,
      paddingVertical: 14,
      borderRadius: 12,
      ...SHADOWS.small,
      flexDirection: "row",
      alignItems: "center",
    },
    loginButtonText: {
      color: colors.lightWhite,
      fontSize: 16,
      fontFamily: "medium",
      marginLeft: 8,
    },
    itemContainer: {
      flexDirection: "row",
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      elevation: 3,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      borderWidth: 1,
      borderColor: `${colors.primary}15`,
    },
    itemImageContainer: {
      width: 100,
      height: 100,
      borderRadius: 12,
      overflow: "hidden",
      ...SHADOWS.small,
    },
    itemImage: {
      width: "100%",
      height: "100%",
    },
    itemDetails: {
      flex: 1,
      marginLeft: 16,
      justifyContent: "space-between",
      paddingVertical: 4,
    },
    itemTitle: {
      fontSize: 18,
      fontFamily: "bold",
      color: colors.text,
      marginBottom: 6,
    },
    itemSupplier: {
      fontSize: 14,
      fontFamily: "regular",
      color: colors.gray,
      marginBottom: 8,
    },
    itemPrice: {
      fontSize: 18,
      fontFamily: "bold",
      color: colors.primary,
    },
    itemActions: {
      justifyContent: "center",
      alignItems: "flex-end",
      paddingLeft: 8,
    },
    actionButton: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: `${colors.red}15`,
      justifyContent: "center",
      alignItems: "center",
      ...SHADOWS.small,
    },
    viewDetailsButton: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 10,
      paddingVertical: 6,
    },
    viewDetailsText: {
      color: colors.primary,
      fontSize: 14,
      fontFamily: "medium",
      marginRight: 4,
    },
    badge: {
      position: "absolute",
      top: 10,
      right: 10,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      backgroundColor: colors.primary,
      zIndex: 1,
    },
    badgeText: {
      color: colors.lightWhite,
      fontSize: 12,
      fontFamily: "medium",
    },
  })

  // Render empty wishlist
  const renderEmptyWishlist = () => (
    <View style={styles.emptyContainer}>
      <Image source={require("../../assets/images/bk.png")} style={styles.emptyImage} resizeMode="contain" />
      <Text style={styles.emptyText}>Your wishlist is empty</Text>
      <Text style={styles.emptySubText}>
        Save your favorite items here to keep track of products you love and want to revisit later
      </Text>
      <TouchableOpacity style={styles.browseButton} onPress={() => router.push("/DecorMate")}>
        <Ionicons name="search" size={20} color={colors.lightWhite} />
        <Text style={styles.browseButtonText}>Browse Products</Text>
      </TouchableOpacity>
    </View>
  )

  // Render wishlist item
  const renderWishlistItem = ({ item, index }) => {
    // Calculate delay for staggered animation
    const delay = index * 100

    return (
      <Animated.View
        style={[
          styles.itemContainer,
          {
            opacity: fadeAnim,
            transform: [
              {
                translateY: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [50, 0],
                }),
              },
            ],
          },
        ]}
      >
        {item.isNew && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>New</Text>
          </View>
        )}

        <TouchableOpacity style={styles.itemImageContainer} onPress={() => handleViewDetails(item._id)}>
          <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
        </TouchableOpacity>

        <View style={styles.itemDetails}>
          <View>
            <Text style={styles.itemTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.itemSupplier}>{item.supplier}</Text>
          </View>

          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={styles.itemPrice}>${item.price}</Text>

            <TouchableOpacity style={styles.viewDetailsButton} onPress={() => handleViewDetails(item._id)}>
              <Text style={styles.viewDetailsText}>View Details</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.itemActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleRemoveFromWishlist(item._id)}
            disabled={actionLoading && actionItemId === item._id}
          >
            {actionLoading && actionItemId === item._id ? (
              <ActivityIndicator size="small" color={colors.red} />
            ) : (
              <Ionicons name="heart-dislike" size={22} color={colors.red} />
            )}
          </TouchableOpacity>
        </View>
      </Animated.View>
    )
  }

  // Check if user is logged in
  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color={colors.lightWhite} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Wishlist</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.emptyContainer}>
          <Image source={require("../../assets/images/bk.png")} style={styles.emptyImage} resizeMode="contain" />
          <Text style={styles.loginText}>Please sign in to view and manage your wishlist items</Text>
          <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate("Login")}>
            <Ionicons name="log-in-outline" size={20} color={colors.lightWhite} />
            <Text style={styles.loginButtonText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={colors.lightWhite} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Wishlist</Text>
        <View style={{ width: 40 }} />
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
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

