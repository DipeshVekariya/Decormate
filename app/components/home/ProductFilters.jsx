"use client"
import { StyleSheet, Text, View, TouchableOpacity, Modal, ScrollView } from "react-native"
import { SIZES } from "../../constants/index"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../../../context/themeContext"
import { useState } from "react"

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

export default function ProductFilters({ 
  selectedPriceRange, 
  selectedSort, 
  onPriceRangeSelect, 
  onSortSelect,
  onApplyFilters,
  onClearFilters 
}) {
  const { colors, theme } = useTheme()
  const [modalVisible, setModalVisible] = useState(false)

  const styles = StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginHorizontal: SIZES.medium,
      marginBottom: SIZES.medium,
    },
    filterButton: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: SIZES.small,
      paddingHorizontal: SIZES.medium,
      borderRadius: SIZES.large,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.border,
      ...(theme === "dark" ? {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 1,
      } : {}),
    },
    filterText: {
      fontSize: SIZES.small,
      fontFamily: "medium",
      color: colors.text,
      marginLeft: SIZES.xSmall,
    },
    clearButton: {
      paddingVertical: SIZES.small,
      paddingHorizontal: SIZES.medium,
      borderRadius: SIZES.large,
      backgroundColor: theme === "dark" ? "rgba(255, 107, 107, 0.1)" : "rgba(255, 107, 107, 0.1)",
      borderWidth: 1,
      borderColor: "#FF6B6B",
    },
    clearText: {
      fontSize: SIZES.small,
      fontFamily: "medium",
      color: "#FF6B6B",
    },
    modalContainer: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "flex-end",
    },
    modalContent: {
      backgroundColor: colors.background,
      borderTopLeftRadius: SIZES.large,
      borderTopRightRadius: SIZES.large,
      paddingTop: SIZES.large,
      paddingBottom: SIZES.xxLarge,
      maxHeight: "80%",
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: SIZES.large,
      marginBottom: SIZES.large,
    },
    modalTitle: {
      fontSize: SIZES.large,
      fontFamily: "bold",
      color: colors.text,
    },
    closeButton: {
      padding: SIZES.small,
      borderRadius: SIZES.medium,
      backgroundColor: colors.cardBackground,
    },
    sectionTitle: {
      fontSize: SIZES.medium,
      fontFamily: "semibold",
      color: colors.text,
      marginBottom: SIZES.small,
      marginHorizontal: SIZES.large,
    },
    optionItem: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: SIZES.medium,
      paddingHorizontal: SIZES.large,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    selectedOption: {
      backgroundColor: theme === "dark" ? "rgba(33, 175, 133, 0.1)" : "rgba(29, 78, 79, 0.1)",
    },
    optionText: {
      fontSize: SIZES.medium,
      fontFamily: "regular",
      color: colors.text,
      marginLeft: SIZES.medium,
      flex: 1,
    },
    selectedOptionText: {
      fontFamily: "semibold",
      color: theme === "dark" ? "#21AF85" : "#1D4E4F",
    },
    checkIcon: {
      marginLeft: "auto",
    },
    applyButton: {
      backgroundColor: theme === "dark" ? "#21AF85" : "#1D4E4F",
      marginHorizontal: SIZES.large,
      marginTop: SIZES.large,
      paddingVertical: SIZES.medium,
      borderRadius: SIZES.medium,
      alignItems: "center",
    },
    applyButtonText: {
      fontSize: SIZES.medium,
      fontFamily: "semibold",
      color: "#FFFFFF",
    },
  })

  const handleApply = () => {
    onApplyFilters()
    setModalVisible(false)
  }

  const getSelectedPriceLabel = () => {
    const selected = priceRanges.find(range => range.id === selectedPriceRange)
    return selected ? selected.label : 'All Prices'
  }

  const getSelectedSortLabel = () => {
    const selected = sortOptions.find(option => option.id === selectedSort)
    return selected ? selected.label : 'Newest First'
  }

  return (
    <>
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="filter-outline" size={16} color={colors.text} />
          <Text style={styles.filterText}>Filters</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.clearButton}
          onPress={onClearFilters}
          activeOpacity={0.7}
        >
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Products</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Ionicons name="close" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionTitle}>Price Range</Text>
              {priceRanges.map((range) => (
                <TouchableOpacity
                  key={range.id}
                  style={[
                    styles.optionItem,
                    selectedPriceRange === range.id && styles.selectedOption,
                  ]}
                  onPress={() => onPriceRangeSelect(range.id)}
                >
                  <Ionicons
                    name={selectedPriceRange === range.id ? "radio-button-on" : "radio-button-off"}
                    size={20}
                    color={selectedPriceRange === range.id ? (theme === "dark" ? "#21AF85" : "#1D4E4F") : colors.text}
                  />
                  <Text
                    style={[
                      styles.optionText,
                      selectedPriceRange === range.id && styles.selectedOptionText,
                    ]}
                  >
                    {range.label}
                  </Text>
                </TouchableOpacity>
              ))}

              <Text style={styles.sectionTitle}>Sort By</Text>
              {sortOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionItem,
                    selectedSort === option.id && styles.selectedOption,
                  ]}
                  onPress={() => onSortSelect(option.id)}
                >
                  <Ionicons
                    name={option.icon}
                    size={20}
                    color={selectedSort === option.id ? (theme === "dark" ? "#21AF85" : "#1D4E4F") : colors.text}
                  />
                  <Text
                    style={[
                      styles.optionText,
                      selectedSort === option.id && styles.selectedOptionText,
                    ]}
                  >
                    {option.label}
                  </Text>
                  {selectedSort === option.id && (
                    <Ionicons
                      name="checkmark"
                      size={20}
                      color={theme === "dark" ? "#21AF85" : "#1D4E4F"}
                      style={styles.checkIcon}
                    />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  )
}

