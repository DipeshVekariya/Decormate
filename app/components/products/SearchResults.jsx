"use client"

import { View, Text, StyleSheet, ActivityIndicator } from "react-native"
import { SIZES } from "../../constants/index"
import SearchTile from "./SearchTile"
import { ScrollView } from "react-native-gesture-handler"
import { useTheme } from "../../../context/themeContext"
import { Ionicons } from "@expo/vector-icons"

const SearchResults = ({ data, searchQuery, isLoading }) => {
  const { colors, theme } = useTheme()

  // Define theme-specific colors
  const themeColor = theme === "dark" ? "#21AF85" : "#1D4E4F"

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      padding: SIZES.medium,
      backgroundColor: colors.background,
    },
    headerContainer: {
      marginBottom: SIZES.large,
      paddingBottom: SIZES.small,
      borderBottomWidth: 1,
      borderBottomColor: theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
    },
    resultsContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: SIZES.small,
    },
    resultsIcon: {
      marginRight: SIZES.small,
    },
    resultsText: {
      fontFamily: "bold",
      fontSize: SIZES.large,
      color: colors.text,
    },
    queryContainer: {
      flexDirection: "row",
      alignItems: "center",
    },
    queryLabel: {
      fontFamily: "regular",
      fontSize: SIZES.medium - 2,
      color: colors.gray,
      marginRight: SIZES.small / 2,
    },
    queryText: {
      fontFamily: "semibold",
      fontSize: SIZES.medium - 2,
      color: themeColor,
    },
    countText: {
      fontFamily: "medium",
      fontSize: SIZES.medium - 2,
      color: colors.gray,
      marginTop: SIZES.small / 2,
    },
    noResultsContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingTop: 50,
    },
    noResultsIcon: {
      marginBottom: SIZES.medium,
    },
    noResultsText: {
      fontFamily: "medium",
      fontSize: SIZES.medium,
      color: colors.text,
      textAlign: "center",
      marginBottom: SIZES.small,
    },
    searchQueryText: {
      fontFamily: "bold",
      fontSize: SIZES.medium,
      color: themeColor,
      textAlign: "center",
      marginBottom: SIZES.large,
    },
    suggestionText: {
      fontFamily: "regular",
      fontSize: SIZES.small + 2,
      color: colors.gray,
      textAlign: "center",
      marginTop: SIZES.medium,
      paddingHorizontal: SIZES.large,
      lineHeight: 20,
    },
    scrollContainer: {
      paddingBottom: SIZES.xxLarge,
    },
    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingTop: 50,
    },
  })

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={themeColor} />
        <Text style={[styles.noResultsText, { marginTop: SIZES.medium }]}>Searching...</Text>
      </View>
    )
  }

  if (data.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.noResultsContainer}>
          <Ionicons name="search-outline" size={50} color={themeColor} style={styles.noResultsIcon} />
          <Text style={styles.noResultsText}>No results found for</Text>
          <Text style={styles.searchQueryText}>"{searchQuery}"</Text>
          <Text style={styles.suggestionText}>
            Try checking your spelling or using more general terms to find what you're looking for.
          </Text>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.resultsContainer}>
          <Ionicons name="list-outline" size={24} color={themeColor} style={styles.resultsIcon} />
          <Text style={styles.resultsText}>Search Results</Text>
        </View>

        <View style={styles.queryContainer}>
          <Text style={styles.queryLabel}>You searched for:</Text>
          <Text style={styles.queryText}>"{searchQuery}"</Text>
        </View>

        <Text style={styles.countText}>
          {data.length} {data.length === 1 ? "product" : "products"} found
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContainer}>
        {data.map((item) => (
          <SearchTile key={item._id} item={item} />
        ))}
      </ScrollView>
    </View>
  )
}

export default SearchResults

