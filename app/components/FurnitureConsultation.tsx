"use client"

import type React from "react"
import { useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Modal,
  ActivityIndicator,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useThemeColors } from "./theme/theme-utils"
import FurnitureDetailView from "./FurnitureDetailView"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useTheme } from "./theme/ThemeProvider"

// Import furniture data
import { livingRoomFurniture, bedroomFurniture, kitchenFurniture, bathroomFurniture } from "./data/furnitureData"

interface FurnitureConsultationProps {
  onClose: () => void
}

interface FurnitureSuggestion {
  name: string
  description: string
  price: string
  image: string
}

const FurnitureConsultation: React.FC<FurnitureConsultationProps> = ({ onClose }) => {
  const colors = useThemeColors()
  const { theme } = useTheme()
  const insets = useSafeAreaInsets()
  const [query, setQuery] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [results, setResults] = useState<FurnitureSuggestion[]>([])
  const [selectedItem, setSelectedItem] = useState<FurnitureSuggestion | null>(null)
  const [activeCategory, setActiveCategory] = useState<string>("all")

  // Categories for filtering
  const categories = [
    { id: "all", name: "All", icon: "grid" },
    { id: "living", name: "Living Room", icon: "tv" },
    { id: "bedroom", name: "Bedroom", icon: "bed" },
    { id: "kitchen", name: "Kitchen", icon: "restaurant" },
    { id: "bathroom", name: "Bathroom", icon: "water" },
  ]

  // Function to handle search
  const handleSearch = () => {
    if (!query.trim()) return

    setIsLoading(true)

    // Simulate AI processing
    setTimeout(() => {
      // Combine all furniture
      const allFurniture = [...livingRoomFurniture, ...bedroomFurniture, ...kitchenFurniture, ...bathroomFurniture]

      // Filter based on query
      const filteredResults = allFurniture.filter(
        (item) =>
          item.name.toLowerCase().includes(query.toLowerCase()) ||
          item.description.toLowerCase().includes(query.toLowerCase()),
      )

      setResults(filteredResults)
      setIsLoading(false)
    }, 1500)
  }

  // Function to filter by category
  const filterByCategory = (categoryId: string) => {
    setActiveCategory(categoryId)
    setIsLoading(true)

    setTimeout(() => {
      let filteredResults: FurnitureSuggestion[] = []

      switch (categoryId) {
        case "living":
          filteredResults = livingRoomFurniture
          break
        case "bedroom":
          filteredResults = bedroomFurniture
          break
        case "kitchen":
          filteredResults = kitchenFurniture
          break
        case "bathroom":
          filteredResults = bathroomFurniture
          break
        case "all":
        default:
          filteredResults = [...livingRoomFurniture, ...bedroomFurniture, ...kitchenFurniture, ...bathroomFurniture]
      }

      setResults(filteredResults)
      setIsLoading(false)
    }, 800)
  }

  // Use the teal color for the header in light mode
  const tealColor = "#1D4E4F"
  const headerColor = theme === "dark" ? "#26B980" : tealColor

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: headerColor,
            paddingTop: insets.top,
          },
        ]}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>AI Furniture Consultation</Text>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeButton}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          >
            <Ionicons name="close" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={[styles.searchBar, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
          <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Describe what you're looking for..."
            placeholderTextColor={colors.textSecondary}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery("")} style={styles.clearButton}>
              <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={[styles.searchButton, { backgroundColor: headerColor }]} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryButton,
              activeCategory === category.id && { backgroundColor: headerColor },
              { borderColor: headerColor },
            ]}
            onPress={() => filterByCategory(category.id)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={category.icon as any}
              size={20}
              color={activeCategory === category.id ? "white" : headerColor}
              style={styles.categoryIcon}
            />
            <Text style={[styles.categoryText, { color: activeCategory === category.id ? "white" : headerColor }]}>
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.resultsContainer}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={headerColor} />
            <Text style={[styles.loadingText, { color: colors.text }]}>AI is analyzing your request...</Text>
          </View>
        ) : results.length > 0 ? (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[styles.resultsTitle, { color: colors.text }]}>{results.length} items found</Text>
            <View style={styles.furnitureGrid}>
              {results.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.furnitureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => setSelectedItem(item)}
                  activeOpacity={0.8}
                >
                  <Image source={{ uri: item.image }} style={styles.furnitureImage} />
                  <View style={styles.furnitureInfo}>
                    <Text style={[styles.furnitureName, { color: colors.text }]} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={[styles.furniturePrice, { color: colors.price || colors.accent || "#3DD598" }]}>{item.price}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.favoriteButton, { backgroundColor: headerColor + "20" }]}
                    onPress={(e) => {
                      e.stopPropagation()
                      // Handle favorite action
                    }}
                  >
                    <Ionicons name="heart-outline" size={18} color={headerColor} />
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>

            {/* Add extra padding at the bottom for safe area */}
            <View style={{ height: insets.bottom + 20 }} />
          </ScrollView>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={60} color={colors.textSecondary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No furniture found</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              Try a different search term or browse by category
            </Text>
          </View>
        )}
      </View>

      {/* Furniture Detail Modal */}
      {selectedItem && (
        <Modal visible={!!selectedItem} animationType="slide" onRequestClose={() => setSelectedItem(null)}>
          <FurnitureDetailView item={selectedItem} onClose={() => setSelectedItem(null)} />
        </Modal>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    flex: 1,
  },
  closeButton: {
    marginLeft: 15,
    padding: 5,
  },
  searchContainer: {
    flexDirection: "row",
    paddingHorizontal: 15,
    paddingVertical: 10,
    alignItems: "center",
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 45,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    fontSize: 16,
  },
  clearButton: {
    padding: 5,
  },
  searchButton: {
    marginLeft: 10,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    height: 45,
    justifyContent: "center",
  },
  searchButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  categoriesContainer: {
    maxHeight: 60,
    paddingVertical: 10,
  },
  categoriesContent: {
    paddingHorizontal: 10,
  },
  categoryButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginHorizontal: 5,
    borderWidth: 1,
  },
  categoryIcon: {
    marginRight: 5,
  },
  categoryText: {
    fontWeight: "500",
  },
  resultsContainer: {
    flex: 1,
    padding: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 15,
  },
  furnitureGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  furnitureCard: {
    width: "48%",
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 15,
    borderWidth: 1,
  },
  furnitureImage: {
    width: "100%",
    height: 150,
  },
  furnitureInfo: {
    padding: 10,
  },
  furnitureName: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 5,
  },
  furniturePrice: {
    fontSize: 16,
    fontWeight: "bold",
  },
  favoriteButton: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 5,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
})

export default FurnitureConsultation

