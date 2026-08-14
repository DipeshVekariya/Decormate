"use client"
import { StyleSheet, Text, View, ActivityIndicator, RefreshControl, TouchableOpacity, ScrollView } from "react-native"
import { SIZES } from "../../constants/index"
import SearchTile from "../products/SearchTile"
import useFetch from "../../../hook/useFetch"
import { useTheme } from "../../../context/themeContext"
import { useState, useEffect, useMemo } from "react"

export default function VerticalProductList({ 
  selectedCategory, 
  selectedPriceRange, 
  selectedSort,
  searchQuery = "" 
}) {
  const { data, error, isLoading, refetch } = useFetch()
  const { colors, theme } = useTheme()
  const [refreshing, setRefreshing] = useState(false)

  const priceRanges = {
    'all': { min: 0, max: Infinity },
    'under-50': { min: 0, max: 50 },
    '50-100': { min: 50, max: 100 },
    '100-200': { min: 100, max: 200 },
    '200-500': { min: 200, max: 500 },
    'over-500': { min: 500, max: Infinity },
  }

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    if (!data) return []

    let filtered = [...data]

    // Filter by category
    if (selectedCategory && selectedCategory !== 'all') {
      filtered = filtered.filter(product => 
        product.category?.toLowerCase().includes(selectedCategory.toLowerCase()) ||
        product.title?.toLowerCase().includes(selectedCategory.toLowerCase()) ||
        product.description?.toLowerCase().includes(selectedCategory.toLowerCase())
      )
    }

    // Filter by price range
    if (selectedPriceRange && selectedPriceRange !== 'all') {
      const range = priceRanges[selectedPriceRange]
      if (range) {
        filtered = filtered.filter(product => {
          const price = parseFloat(product.price) || 0
          return price >= range.min && price <= range.max
        })
      }
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(product =>
        product.title?.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query) ||
        product.category?.toLowerCase().includes(query) ||
        product.supplier?.toLowerCase().includes(query)
      )
    }

    // Sort products
    switch (selectedSort) {
      case 'price-low':
        filtered.sort((a, b) => (parseFloat(a.price) || 0) - (parseFloat(b.price) || 0))
        break
      case 'price-high':
        filtered.sort((a, b) => (parseFloat(b.price) || 0) - (parseFloat(a.price) || 0))
        break
      case 'popular':
        // Sort by some popularity metric (you can adjust this based on your data)
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0))
        break
      case 'rating':
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0))
        break
      case 'newest':
      default:
        // Sort by creation date or keep original order
        filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        break
    }

    return filtered
  }, [data, selectedCategory, selectedPriceRange, selectedSort, searchQuery])

  const onRefresh = async () => {
    setRefreshing(true)
    try {
      await refetch()
    } finally {
      setRefreshing(false)
    }
  }

  const renderProduct = ({ item }) => <SearchTile item={item} />

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>
        {searchQuery ? `No products found for "${searchQuery}"` : "No products available"}
      </Text>
      <Text style={styles.emptySubtext}>
        Try adjusting your filters or search terms
      </Text>
    </View>
  )

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <Text style={styles.resultsText}>
        {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found
      </Text>
    </View>
  )

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    headerContainer: {
      paddingHorizontal: SIZES.medium,
      paddingVertical: SIZES.small,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    resultsText: {
      fontSize: SIZES.small,
      fontFamily: "medium",
      color: colors.gray,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: SIZES.xxLarge,
    },
    errorContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: SIZES.large,
    },
    errorText: {
      fontSize: SIZES.medium,
      fontFamily: "medium",
      color: colors.text,
      textAlign: "center",
      marginBottom: SIZES.small,
    },
    retryButton: {
      backgroundColor: theme === "dark" ? "#21AF85" : "#1D4E4F",
      paddingHorizontal: SIZES.large,
      paddingVertical: SIZES.medium,
      borderRadius: SIZES.medium,
    },
    retryText: {
      color: "#FFFFFF",
      fontSize: SIZES.medium,
      fontFamily: "semibold",
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: SIZES.large,
      paddingVertical: SIZES.xxLarge,
    },
    emptyText: {
      fontSize: SIZES.large,
      fontFamily: "semibold",
      color: colors.text,
      textAlign: "center",
      marginBottom: SIZES.small,
    },
    emptySubtext: {
      fontSize: SIZES.medium,
      color: colors.gray,
      textAlign: "center",
    },
    listContainer: {
      paddingHorizontal: SIZES.small,
    },
  })

  if (isLoading && !refreshing) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={theme === "dark" ? "#21AF85" : "#1D4E4F"} />
        <Text style={[styles.resultsText, { marginTop: SIZES.medium }]}>
          Loading products...
        </Text>
      </View>
    )
  }

  if (error) {
    return (
      <View style={[styles.container, styles.errorContainer]}>
        <Text style={styles.errorText}>Something went wrong</Text>
        <TouchableOpacity style={styles.retryButton} onPress={refetch}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme === "dark" ? "#21AF85" : "#1D4E4F"]}
            tintColor={theme === "dark" ? "#21AF85" : "#1D4E4F"}
          />
        }
      >
        {renderHeader()}
        {filteredProducts.map((item, index) => (
          <View key={item._id}>
            {renderProduct({ item, index })}
            {index < filteredProducts.length - 1 && <View style={{ height: SIZES.small }} />}
          </View>
        ))}
        {filteredProducts.length === 0 && renderEmptyComponent()}
      </ScrollView>
    </View>
  )
}
