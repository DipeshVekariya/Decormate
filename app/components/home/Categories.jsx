"use client"
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from "react-native"
import { SIZES } from "../../constants/index"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../../../context/themeContext"

const categories = [
  { id: 'all', name: 'All', icon: 'grid-outline', color: '#1D4E4F' },
  { id: 'living', name: 'Living Room', icon: 'home-outline', color: '#FF6B6B' },
  { id: 'bedroom', name: 'Bedroom', icon: 'bed-outline', color: '#4ECDC4' },
  { id: 'kitchen', name: 'Kitchen', icon: 'restaurant-outline', color: '#45B7D1' },
  { id: 'bathroom', name: 'Bathroom', icon: 'water-outline', color: '#96CEB4' },
  { id: 'office', name: 'Office', icon: 'briefcase-outline', color: '#FECA57' },
  { id: 'outdoor', name: 'Outdoor', icon: 'leaf-outline', color: '#48CAE4' },
  { id: 'decor', name: 'Decor', icon: 'sparkles-outline', color: '#FF9FF3' },
]

export default function Categories({ selectedCategory, onCategorySelect }) {
  const { colors, theme } = useTheme()

  const styles = StyleSheet.create({
    container: {
      marginVertical: SIZES.medium,
    },
    title: {
      fontSize: SIZES.large,
      fontFamily: "bold",
      color: colors.text,
      marginBottom: SIZES.small,
      marginHorizontal: SIZES.medium,
    },
    scrollContainer: {
      paddingHorizontal: SIZES.small,
    },
    categoryItem: {
      alignItems: "center",
      marginRight: SIZES.medium,
      paddingVertical: SIZES.small,
      paddingHorizontal: SIZES.medium,
      borderRadius: SIZES.large,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.border,
      minWidth: 80,
      ...(theme === "dark" ? {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
      } : {}),
    },
    selectedCategory: {
      backgroundColor: theme === "dark" ? "#21AF85" : "#1D4E4F",
      borderColor: theme === "dark" ? "#21AF85" : "#1D4E4F",
    },
    categoryIcon: {
      marginBottom: SIZES.xSmall / 2,
    },
    categoryText: {
      fontSize: SIZES.small,
      fontFamily: "medium",
      color: colors.text,
      textAlign: "center",
    },
    selectedCategoryText: {
      color: "#FFFFFF",
    },
  })

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Categories</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryItem,
              selectedCategory === category.id && styles.selectedCategory,
            ]}
            onPress={() => onCategorySelect(category.id)}
            activeOpacity={0.7}
          >
            <View style={styles.categoryIcon}>
              <Ionicons
                name={category.icon}
                size={24}
                color={
                  selectedCategory === category.id
                    ? "#FFFFFF"
                    : theme === "dark"
                    ? "#21AF85"
                    : category.color
                }
              />
            </View>
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category.id && styles.selectedCategoryText,
              ]}
            >
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  )
}

