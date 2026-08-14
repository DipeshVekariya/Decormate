"use client"

// Update the styles to use theme colors
import { useTheme } from "../../../context/themeContext"

// Export a function that returns the styles based on the current theme
import { StyleSheet } from "react-native"
import { SIZES } from "../../constants"

export default function getStyles() {
  const { colors } = useTheme()

  return StyleSheet.create({
    container: {
      width: "100%",
    },
    welcomeTxt: (color, size) => ({
      fontFamily: "bold",
      fontSize: SIZES.xxLarge - 10,
      marginTop: size,
      color: color,
      marginHorizontal: 12,
    }),
    searchContainer: {
      flexDirection: "row",
      justifyContent: "center",
      alignContent: "center",
      backgroundColor: colors.searchBackground,
      borderRadius: SIZES.medium,
      marginVertical: SIZES.medium,
      height: 50,
    },
    searchIcon: {
      marginTop: SIZES.small,
      marginHorizontal: SIZES.small,
    },
    searchWrapper: {
      flex: 1,
      backgroundColor: colors.searchBackground,
      marginRight: SIZES.small,
      borderRadius: SIZES.small,
    },
    searchInput: {
      fontFamily: "regular",
      width: "100%",
      height: "100%",
      paddingHorizontal: SIZES.small,
      color: colors.text,
    },
    searchBtn: {
      width: 50,
      height: "100%",
      borderRadius: SIZES.medium,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },
  })
}

