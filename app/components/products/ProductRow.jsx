"use client"
import { StyleSheet, FlatList, Text, View, ActivityIndicator } from "react-native"
import { SIZES } from "../../constants/index"
import ProductCardView from "./ProductCardView"
import useFetch from "../../../hook/useFetch"
import { useTheme } from "../../../context/themeContext"

export default function ProductRow() {
  const { data, error, isLoading } = useFetch()
  const { colors, theme } = useTheme()

  const styles = StyleSheet.create({
    container: {
      marginTop: SIZES.small,
      marginBottom: SIZES.medium,
      backgroundColor: colors.background,
    },
    errorText: {
      color: colors.text,
      textAlign: "center",
      padding: SIZES.medium,
    },
    loadingContainer: {
      alignItems: "center",
      paddingVertical: SIZES.medium,
    },
    rowContainer: {
      marginBottom: SIZES.small,
    },
  })

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size={SIZES.large} color={colors.primary} />
      </View>
    )
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Something went wrong</Text>
      </View>
    )
  }

  // Create two separate arrays for the two rows
  const firstRowData = data ? data.slice(0, 10) : []
  const secondRowData = data ? data.slice(10, 20) : []

  return (
    <View style={styles.container}>
      {/* First Row */}
      <View style={styles.rowContainer}>
        <FlatList
          data={firstRowData}
          renderItem={({ item }) => <ProductCardView item={item} />}
          keyExtractor={(item) => `row1-${item._id}`}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>

      {/* Second Row */}
      <View style={styles.rowContainer}>
        <FlatList
          data={secondRowData}
          renderItem={({ item }) => <ProductCardView item={item} />}
          keyExtractor={(item) => `row2-${item._id}`}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>
    </View>
  )
}

