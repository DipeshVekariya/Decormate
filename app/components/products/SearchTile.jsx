"use client"
import { StyleSheet, Text, Image, TouchableOpacity, View } from "react-native"
import { SIZES, SHADOWS } from "../../constants/index"
import { router } from "expo-router"
import { useTheme } from "../../../context/themeContext"
import { Ionicons } from "@expo/vector-icons"

const SearchTile = ({ item }) => {
  const { colors, theme } = useTheme()

  // Use accent color for prices (unified across app)
  const accentColor = colors.price || colors.accent || "#3DD598"

  // Define theme-specific border colors
  const borderColor = theme === "dark" ? "rgba(33, 175, 133, 0.3)" : "rgba(29, 78, 79, 0.15)"

  const handlePress = () => {
    if (!item?._id) {
      console.error("Product ID is missing")
      return
    }
    router.push(`/product-details/${item._id}`)
  }

  const styles = StyleSheet.create({
    container: {
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: SIZES.medium,
      flexDirection: "row",
      padding: SIZES.medium + 2,
      borderRadius: SIZES.medium,
      backgroundColor: colors.cardBackground,
      ...SHADOWS.medium,
      shadowColor: theme === "dark" ? "rgba(0,0,0,0.3)" : colors.gray,
      borderWidth: 1,
      borderColor: borderColor,
      elevation: 3,
    },
    imageContainer: {
      width: 85,
      height: 85,
      borderRadius: SIZES.medium,
      overflow: "hidden",
      ...SHADOWS.small,
      borderWidth: 1,
      borderColor: borderColor,
      backgroundColor: colors.background,
    },
    productImg: {
      width: "100%",
      height: "100%",
      resizeMode: "cover",
    },
    textContainer: {
      flex: 1,
      marginHorizontal: SIZES.medium,
      justifyContent: "center",
    },
    productTitle: {
      fontSize: SIZES.medium + 1,
      fontFamily: "bold",
      color: colors.text,
      marginBottom: 4,
    },
    supplierContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 4,
    },
    supplierIcon: {
      marginRight: 4,
    },
    supplier: {
      fontSize: SIZES.small + 2,
      fontFamily: "regular",
      color: colors.gray,
    },
    priceContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 2,
    },
    price: {
      fontSize: SIZES.medium + 1,
      fontFamily: "bold",
      color: accentColor,
    },
    rightContainer: {
      alignItems: "center",
      justifyContent: "center",
      paddingRight: SIZES.small,
    },
    heartButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme === "dark" ? "rgba(61, 213, 152, 0.1)" : "rgba(61, 213, 152, 0.05)",
      justifyContent: "center",
      alignItems: "center",
      marginTop: SIZES.small,
    },
  })

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress} activeOpacity={0.7}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: item.imageUrl }} style={styles.productImg} />
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.productTitle} numberOfLines={1}>
          {item.title}
        </Text>

        <View style={styles.supplierContainer}>
          <Ionicons name="business-outline" size={14} color={colors.gray} style={styles.supplierIcon} />
          <Text style={styles.supplier} numberOfLines={1}>
            {item.supplier}
          </Text>
        </View>

        <View style={styles.priceContainer}>
          <Ionicons name="pricetag-outline" size={16} color={accentColor} style={styles.supplierIcon} />
          <Text style={styles.price}>${item.price}</Text>
        </View>
      </View>

      <View style={styles.rightContainer}>
        <TouchableOpacity style={styles.heartButton} activeOpacity={0.7}>
          <Ionicons name="heart-outline" size={18} color={accentColor} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  )
}

export default SearchTile

