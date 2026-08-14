import React, { useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Image } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../context/themeContext'
import { useRouter } from 'expo-router'
import useFetch from '../hook/useFetch'
import { SIZES } from '../constants'

const priceRanges = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-50', label: 'Under $50', min: 0, max: 50 },
  { id: '50-100', label: '$50 - $100', min: 50, max: 100 },
  { id: '100-200', label: '$100 - $200', min: 100, max: 200 },
  { id: '200-500', label: '$200 - $500', min: 200, max: 500 },
  { id: 'over-500', label: 'Over $500', min: 500, max: Infinity },
]

const sortOptions = [
  { id: 'newest', label: 'Newest First', icon: 'time-outline' },
  { id: 'price-low', label: 'Price: Low to High', icon: 'arrow-up-outline' },
  { id: 'price-high', label: 'Price: High to Low', icon: 'arrow-down-outline' },
  { id: 'popular', label: 'Most Popular', icon: 'flame-outline' },
  { id: 'rating', label: 'Highest Rated', icon: 'star-outline' },
]

const categories = [
  { id: 'all', label: 'All Categories', icon: 'grid-outline' },
  { id: 'Living Room', label: 'Living Room', icon: 'home-outline' },
  { id: 'Bedroom', label: 'Bedroom', icon: 'bed-outline' },
  { id: 'Dining & Kitchen', label: 'Dining & Kitchen', icon: 'restaurant-outline' },
  { id: 'Office', label: 'Office', icon: 'briefcase-outline' },
  { id: 'Outdoor', label: 'Outdoor', icon: 'leaf-outline' },
  { id: 'Kids & Nursery', label: 'Kids & Nursery', icon: 'heart-outline' },
]

export default function AllProductsScreen() {
  const { colors, theme } = useTheme()
  const router = useRouter()
  const { data: allProducts, isLoading, error } = useFetch()
  
  const [selectedPriceRange, setSelectedPriceRange] = useState('all')
  const [selectedSort, setSelectedSort] = useState('newest')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showPriceModal, setShowPriceModal] = useState(false)
  const [showSortModal, setShowSortModal] = useState(false)
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [filteredProducts, setFilteredProducts] = useState([])

  // Filter and sort products
  useEffect(() => {
    if (!allProducts) return

    let filtered = [...allProducts]

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category === selectedCategory)
    }

    // Filter by price range
    if (selectedPriceRange !== 'all') {
      const range = priceRanges.find(r => r.id === selectedPriceRange)
      if (range) {
        filtered = filtered.filter(product => 
          product.price >= range.min && product.price <= range.max
        )
      }
    }

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(product =>
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Sort products
    switch (selectedSort) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price)
        break
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price)
        break
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        break
      case 'popular':
        filtered.sort((a, b) => (b.views || 0) - (a.views || 0))
        break
      case 'rating':
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0))
        break
    }

    setFilteredProducts(filtered)
  }, [allProducts, selectedCategory, selectedPriceRange, selectedSort, searchQuery])

  const clearFilters = () => {
    setSelectedPriceRange('all')
    setSelectedSort('newest')
    setSelectedCategory('all')
    setSearchQuery('')
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 60,
      paddingBottom: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.gray2,
    },
    backButton: {
      padding: 8,
      borderRadius: 20,
      backgroundColor: colors.cardBackground,
      marginRight: 10,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
    },
    clearButton: {
      paddingHorizontal: 15,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.primary + '20',
    },
    clearText: {
      color: colors.primary,
      fontWeight: '600',
    },
    searchContainer: {
      paddingHorizontal: 20,
      paddingVertical: 15,
    },
    searchInput: {
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      paddingHorizontal: 15,
      paddingVertical: 12,
      fontSize: 16,
      color: colors.text,
      borderWidth: 1,
      borderColor: colors.gray2,
    },
    filtersContainer: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      paddingBottom: 15,
      gap: 10,
    },
    filterButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 12,
      backgroundColor: colors.cardBackground,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.gray2,
    },
    filterButtonText: {
      fontSize: 14,
      color: colors.text,
      marginLeft: 5,
    },
    productsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 20,
      justifyContent: 'space-between',
    },
    productCard: {
      width: '48%',
      marginBottom: 15,
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      overflow: 'hidden',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    productImage: {
      width: '100%',
      height: 150,
    },
    productInfo: {
      padding: 12,
    },
    productTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 5,
    },
    productPrice: {
      fontSize: 16,
      fontWeight: 'bold',
      color: colors.primary,
    },
    productCategory: {
      fontSize: 12,
      color: colors.gray2,
      marginTop: 2,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 50,
    },
    loadingText: {
      color: colors.text,
      marginTop: 10,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 50,
    },
    emptyText: {
      color: colors.text,
      fontSize: 16,
      textAlign: 'center',
    },
    modal: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 20,
      maxHeight: '70%',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
    },
    closeButton: {
      padding: 5,
    },
    optionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 15,
      paddingHorizontal: 20,
      borderRadius: 12,
      marginBottom: 10,
    },
    selectedOption: {
      backgroundColor: colors.primary + '20',
    },
    optionText: {
      fontSize: 16,
      color: colors.text,
      marginLeft: 15,
    },
    selectedOptionText: {
      color: colors.primary,
      fontWeight: '600',
    },
    optionIcon: {
      marginRight: 10,
    },
    resultsCount: {
      paddingHorizontal: 20,
      paddingBottom: 10,
    },
    resultsText: {
      color: colors.gray2,
      fontSize: 14,
    },
  })

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>All Products</Text>
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading products...</Text>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => router.push('/(tabs)')}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Products</Text>
        <TouchableOpacity style={styles.clearButton} onPress={clearFilters}>
          <Text style={styles.clearText}>Clear All</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor={colors.gray2}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowCategoryModal(true)}
        >
          <Ionicons name="grid-outline" size={16} color={colors.text} />
          <Text style={styles.filterButtonText}>
            {categories.find(cat => cat.id === selectedCategory)?.label || 'Category'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowPriceModal(true)}
        >
          <Ionicons name="cash-outline" size={16} color={colors.text} />
          <Text style={styles.filterButtonText}>
            {priceRanges.find(range => range.id === selectedPriceRange)?.label || 'Price'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowSortModal(true)}
        >
          <Ionicons name="swap-vertical-outline" size={16} color={colors.text} />
          <Text style={styles.filterButtonText}>
            {sortOptions.find(sort => sort.id === selectedSort)?.label || 'Sort'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Results Count */}
      <View style={styles.resultsCount}>
        <Text style={styles.resultsText}>
          {filteredProducts.length} products found
        </Text>
      </View>

      {/* Products Grid */}
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.productsGrid}>
          {filteredProducts.map((product) => (
            <TouchableOpacity
              key={product._id}
              style={styles.productCard}
              onPress={() => router.push(`/product-details/${product._id}`)}
            >
              <Image
                source={{ uri: product.imageUrl }}
                style={styles.productImage}
                resizeMode="cover"
              />
              <View style={styles.productInfo}>
                <Text style={styles.productTitle} numberOfLines={2}>
                  {product.title}
                </Text>
                <Text style={styles.productPrice}>
                  ${product.price?.toLocaleString()}
                </Text>
                <Text style={styles.productCategory}>
                  {product.category}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {filteredProducts.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No products found matching your criteria</Text>
          </View>
        )}
      </ScrollView>

      {/* Category Modal */}
      <Modal visible={showCategoryModal} transparent animationType="slide">
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.optionButton,
                    selectedCategory === category.id && styles.selectedOption,
                  ]}
                  onPress={() => {
                    setSelectedCategory(category.id)
                    setShowCategoryModal(false)
                  }}
                >
                  <Ionicons 
                    name={category.icon as any} 
                    size={20} 
                    color={selectedCategory === category.id ? colors.primary : colors.gray2}
                    style={styles.optionIcon}
                  />
                  <Text style={[
                    styles.optionText,
                    selectedCategory === category.id && styles.selectedOptionText,
                  ]}>
                    {category.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Price Range Modal */}
      <Modal visible={showPriceModal} transparent animationType="slide">
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Price Range</Text>
              <TouchableOpacity onPress={() => setShowPriceModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {priceRanges.map((range) => (
                <TouchableOpacity
                  key={range.id}
                  style={[
                    styles.optionButton,
                    selectedPriceRange === range.id && styles.selectedOption,
                  ]}
                  onPress={() => {
                    setSelectedPriceRange(range.id)
                    setShowPriceModal(false)
                  }}
                >
                  <Text style={[
                    styles.optionText,
                    selectedPriceRange === range.id && styles.selectedOptionText,
                  ]}>
                    {range.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Sort Modal */}
      <Modal visible={showSortModal} transparent animationType="slide">
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sort By</Text>
              <TouchableOpacity onPress={() => setShowSortModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {sortOptions.map((sort) => (
                <TouchableOpacity
                  key={sort.id}
                  style={[
                    styles.optionButton,
                    selectedSort === sort.id && styles.selectedOption,
                  ]}
                  onPress={() => {
                    setSelectedSort(sort.id)
                    setShowSortModal(false)
                  }}
                >
                  <Ionicons 
                    name={sort.icon as any} 
                    size={20} 
                    color={selectedSort === sort.id ? colors.primary : colors.gray2}
                    style={styles.optionIcon}
                  />
                  <Text style={[
                    styles.optionText,
                    selectedSort === sort.id && styles.selectedOptionText,
                  ]}>
                    {sort.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  )
}
