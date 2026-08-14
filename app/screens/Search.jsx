"use client"

import { View, Text, TouchableOpacity, Image, TextInput, StyleSheet, Dimensions, Keyboard } from "react-native"
import { useState, useEffect, useCallback, useRef } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
import { SIZES, SHADOWS } from "../constants/index"
import { Feather, Ionicons } from "@expo/vector-icons"
import axios from "axios"
import { useTheme } from "../../context/themeContext"
import { router } from "expo-router"
import SearchResults from "../components/products/SearchResults"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { getApiUrl, API_CONFIG } from "../../config/api"

const { width, height } = Dimensions.get("window")

const Search = () => {
  const [searchKey, setSearchKey] = useState("")
  const [searchResult, setSearchResult] = useState([])
  const [isSearchMode, setIsSearchMode] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const { colors, theme } = useTheme()
  const inputRef = useRef(null)

  // Define theme-specific colors
  const themeColor = theme === "dark" ? "#21AF85" : "#1D4E4F"

  // Use useRef to store the timeout ID
  const timeoutRef = useRef(null)

  // Cleanup function to prevent memory leaks and issues with navigation
  useEffect(() => {
    // Cleanup function that runs when component unmounts
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  // Improved debounced search function
  const performSearch = useCallback(async (text) => {
    if (!text.trim()) {
      setSearchResult([])
      return
    }

    setIsLoading(true)
    try {
      const response = await axios.get(getApiUrl(`${API_CONFIG.ENDPOINTS.PRODUCTS_SEARCH}/${text}`))
      // Check if component is still mounted before updating state
      setSearchResult(response.data)

      // Switch to clear mode if we have results
      if (response.data.length > 0) {
        setIsSearchMode(false)
      }
    } catch (error) {
      console.log("Failed to get data", error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Handle text change with debounced search
  const handleTextChange = useCallback(
    (text) => {
      setSearchKey(text)

      // Clear any existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      // Set a new timeout
      timeoutRef.current = setTimeout(() => {
        performSearch(text)
      }, 500)
    },
    [performSearch],
  )

  // Manual search function (for search button)
  const handleSearch = useCallback(async () => {
    Keyboard.dismiss()

    if (!searchKey.trim()) return

    // Clear any existing timeout to prevent duplicate searches
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }

    performSearch(searchKey)
  }, [searchKey, performSearch])

  // Clear search results and text
  const handleClear = useCallback(() => {
    setSearchResult([])
    setSearchKey("")
    setIsSearchMode(true)

    // Focus the input after clearing
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus()
      }
    }, 100)
  }, [])

  // Handle toggle button press
  const handleTogglePress = useCallback(() => {
    if (isSearchMode) {
      handleSearch()
    } else {
      handleClear()
    }
  }, [isSearchMode, handleSearch, handleClear])

  // Handle back button press
  const handleBackPress = () => {
    router.back()
  }

  // Handle focus on search input
  const handleSearchFocus = () => {
    // You can add any additional logic here when the search input is focused
  }

  const styles = StyleSheet.create({
    rootContainer: {
      flex: 1,
    },
    safeContainer: {
      flex: 1,
      backgroundColor: colors.background,
      paddingTop: SIZES.medium,
    },
    searchContainer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginVertical: SIZES.small,
      height: 56,
      marginHorizontal: SIZES.medium,
      backgroundColor: theme === "dark" ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.03)",
      borderRadius: SIZES.large,
      borderWidth: 1,
      borderColor: theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
      ...SHADOWS.small,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: "center",
      alignItems: "center",
      marginLeft: SIZES.small / 2,
    },
    searchWrapper: {
      flex: 1,
      height: "100%",
      justifyContent: "center",
      paddingHorizontal: SIZES.small,
    },
    searchInput: {
      fontFamily: "regular",
      fontSize: SIZES.medium,
      color: colors.text,
      height: "100%",
    },
    searchBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: "center",
      alignItems: "center",
      marginRight: SIZES.medium,
      backgroundColor: theme === "dark" ? "rgba(33, 175, 133, 0.15)" : "rgba(29, 78, 79, 0.08)",
    },
    clearBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: "center",
      alignItems: "center",
      marginRight: SIZES.medium,
      backgroundColor: theme === "dark" ? "rgba(255, 59, 48, 0.15)" : "rgba(255, 59, 48, 0.08)",
    },
    resultsContainer: {
      flex: 1,
      paddingHorizontal: SIZES.medium,
    },
    emptyContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: SIZES.large,
    },
    emptyImage: {
      resizeMode: "contain",
      width: width * 0.7,
      height: height * 0.3,
      opacity: 0.8,
      marginBottom: SIZES.large,
    },
    emptyText: {
      fontFamily: "medium",
      fontSize: SIZES.medium + 2,
      color: colors.text,
      textAlign: "center",
      marginBottom: SIZES.small,
    },
    emptySubText: {
      fontFamily: "regular",
      fontSize: SIZES.small + 2,
      color: colors.gray,
      textAlign: "center",
      paddingHorizontal: SIZES.large,
      lineHeight: 22,
    },
  })

  return (
    <GestureHandlerRootView style={styles.rootContainer}>
      <SafeAreaView style={styles.safeContainer}>
        {/* Elegant Search Bar */}
        <View style={styles.searchContainer}>
          <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>

          <View style={styles.searchWrapper}>
            <TextInput
              ref={inputRef}
              style={styles.searchInput}
              value={searchKey}
              onChangeText={handleTextChange}
              placeholder="What are you looking for?"
              placeholderTextColor={theme === "dark" ? "rgba(255, 255, 255, 0.4)" : colors.gray}
              onSubmitEditing={isSearchMode ? handleSearch : null}
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
              autoFocus={false} // Prevent keyboard from showing automatically
              onFocus={handleSearchFocus}
            />
          </View>

          {searchKey.length > 0 && (
            <TouchableOpacity style={isSearchMode ? styles.searchBtn : styles.clearBtn} onPress={handleTogglePress}>
              {isSearchMode ? (
                <Feather name="search" size={22} color={themeColor} />
              ) : (
                <Ionicons name="close" size={22} color={theme === "dark" ? "#FF6B6B" : "#FF3B30"} />
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Search Results */}
        {searchKey.length > 0 ? (
          <SearchResults data={searchResult} searchQuery={searchKey} isLoading={isLoading} />
        ) : (
          <View style={styles.emptyContainer}>
            <Image source={require("../../assets/images/Pose23.png")} style={styles.emptyImage} />
            <Text style={styles.emptyText}>Find Your Perfect Home Decor</Text>
            <Text style={styles.emptySubText}>
              Search for furniture, lighting, accessories and more to transform your living space
            </Text>
          </View>
        )}
      </SafeAreaView>
    </GestureHandlerRootView>
  )
}

export default Search

