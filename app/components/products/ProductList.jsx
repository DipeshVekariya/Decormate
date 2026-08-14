"use client"

import { useState, useEffect } from "react"
import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
  Platform,
  SafeAreaView,
  FlatList,
  useWindowDimensions,
} from "react-native"
import { SIZES, SHADOWS } from "../../constants/index"
import useFetch from "../../../hook/useFetch"
import ProductCardView from "./ProductCardView"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useTheme } from "../../../context/themeContext"

const ProductList = () => {
  const { data, error, isLoading } = useFetch()
  const navigation = useNavigation()
  const { colors, theme } = useTheme()
  const window = useWindowDimensions()

  // Get screen dimensions and update on layout change
  const [dimensions, setDimensions] = useState({
    width: window.width,
    height: window.height,
  })

  // Calculate number of columns based on screen width and orientation
  const [numColumns, setNumColumns] = useState(2)

  // Theme colors
  const themeColor = theme === "dark" ? "#21AF85" : "#1D4E4F"
  const cardBgColor = theme === "dark" ? "#1A1A1A" : "#F5F7FA"
  const cardBorderColor = theme === "dark" ? "#333" : "transparent"
  const shadowOpacity = theme === "dark" ? 0.3 : 0.1

  useEffect(() => {
    // Update dimensions when screen size changes
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setDimensions({
        width: window.width,
        height: window.height,
      })
    })

    return () => subscription?.remove()
  }, [])

  // Dynamically calculate number of columns based on screen width and orientation
  useEffect(() => {
    const isLandscape = dimensions.width > dimensions.height

    if (dimensions.width >= 1200) {
      // Large tablets and desktops in landscape
      setNumColumns(isLandscape ? 5 : 4)
    } else if (dimensions.width >= 900) {
      // Medium tablets and small desktops
      setNumColumns(isLandscape ? 4 : 3)
    } else if (dimensions.width >= 600) {
      // Small tablets and large phones
      setNumColumns(isLandscape ? 3 : 2)
    } else {
      // Phones
      setNumColumns(isLandscape ? 3 : 2)
    }
  }, [dimensions.width, dimensions.height])

  // Calculate item width based on screen dimensions and number of columns
  const calculateItemWidth = () => {
    // Total horizontal padding of the container
    const containerPadding = SIZES.medium * 2

    // Gap between items (total gaps = numColumns - 1)
    const totalGap = SIZES.medium * (numColumns - 1)

    // Available width for all items
    const availableWidth = dimensions.width - containerPadding - totalGap

    // Width per item
    return availableWidth / numColumns
  }

  const itemWidth = calculateItemWidth()

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      width: "100%",
    },
    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
    },
    banner: {
      backgroundColor: themeColor,
      paddingTop: Platform.OS === "ios" ? SIZES.large : SIZES.medium,
      paddingBottom: SIZES.medium,
      paddingHorizontal: SIZES.medium,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      width: "100%",
      elevation: 4,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 3,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: "rgba(255, 255, 255, 0.2)",
      justifyContent: "center",
      alignItems: "center",
      marginRight: SIZES.small,
    },
    headerTitle: {
      fontSize: SIZES.large,
      fontFamily: "bold",
      color: "#FFFFFF",
      flex: 1,
      textAlign: "center",
    },
    headerRight: {
      width: 40,
    },
    productsContainer: {
      flex: 1,
      width: "100%",
    },
    listContainer: {
      padding: SIZES.medium,
      width: "100%",
    },
    gridContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      width: "100%",
    },
    itemWrapper: {
      width: `${100 / numColumns}%`,
      paddingHorizontal: SIZES.small / 2,
      paddingBottom: SIZES.medium,
    },
    itemContainer: {
      width: "100%",
      backgroundColor: cardBgColor,
      borderRadius: 16,
      overflow: "hidden",
      ...SHADOWS.medium,
      shadowOpacity: shadowOpacity,
      borderWidth: theme === "dark" ? 1 : 0,
      borderColor: cardBorderColor,
    },
    errorContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: SIZES.large,
    },
    errorText: {
      fontFamily: "medium",
      fontSize: SIZES.medium,
      color: theme === "dark" ? "#FF6B6B" : "#FF3B30",
      textAlign: "center",
      marginTop: SIZES.small,
    },
    retryButton: {
      marginTop: SIZES.medium,
      backgroundColor: themeColor,
      paddingHorizontal: SIZES.medium,
      paddingVertical: SIZES.small,
      borderRadius: SIZES.small,
      flexDirection: "row",
      alignItems: "center",
    },
    retryButtonText: {
      color: "#FFFFFF",
      fontFamily: "medium",
      marginLeft: SIZES.small / 2,
    },
    noProductsContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: SIZES.large,
    },
    noProductsText: {
      fontFamily: "medium",
      fontSize: SIZES.medium,
      color: colors.text,
      textAlign: "center",
      marginTop: SIZES.small,
    },
    countBadge: {
      position: "absolute",
      top: -5,
      right: -5,
      backgroundColor: theme === "dark" ? "#FF6B6B" : "#FF3B30",
      borderRadius: 10,
      minWidth: 20,
      height: 20,
      justifyContent: "center",
      alignItems: "center",
    },
    countText: {
      color: "#FFFFFF",
      fontSize: 12,
      fontFamily: "bold",
    },
  })

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.banner}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>All Products</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColor} />
          <Text style={{ color: colors.text, marginTop: SIZES.medium, fontFamily: "medium" }}>Loading products...</Text>
        </View>
      </SafeAreaView>
    )
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.banner}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>All Products</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={60} color={theme === "dark" ? "#FF6B6B" : "#FF3B30"} />
          <Text style={styles.errorText}>Something went wrong while loading products.</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => navigation.replace("ProductList")}>
            <Ionicons name="refresh" size={18} color="#FFFFFF" />
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  if (!data || data.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.banner}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>All Products</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.noProductsContainer}>
          <Ionicons name="cube-outline" size={60} color={themeColor} />
          <Text style={styles.noProductsText}>No products available at the moment.</Text>
        </View>
      </SafeAreaView>
    )
  }

  // Render item for FlatList
  const renderItem = ({ item }) => (
    <View style={styles.itemWrapper}>
      <View style={styles.itemContainer}>
        <ProductCardView item={item} containerWidth="100%" />
      </View>
    </View>
  )

  return (
    <SafeAreaView style={styles.container}>
      {/* Banner with back button */}
      <View style={styles.banner}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Products</Text>
        {/* <View style={styles.headerRight}>
          {data && data.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{data.length}</Text>
            </View>
          )}
        </View> */}
      </View>

      <View style={styles.productsContainer}>
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={(item) => item._id}
          numColumns={numColumns}
          key={numColumns} // This forces FlatList to re-render when numColumns changes
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          initialNumToRender={numColumns * 2}
          maxToRenderPerBatch={numColumns * 2}
          windowSize={5}
        />
      </View>
    </SafeAreaView>
  )
}

export default ProductList

