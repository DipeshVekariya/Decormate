"use client"
import { View, Text, TouchableOpacity, StyleSheet } from "react-native"
import { SIZES, SHADOWS } from "../../constants/index"
import { MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons"
import { useTheme } from "../../../context/themeContext"
import { router } from "expo-router"
const Welcome = () => {
  const { colors: themeColors, theme } = useTheme()
  // Override colors for dark theme to use green
  const colors = {
    ...themeColors,
    primary: theme === "dark" ? "#21AF85" : themeColors.primary,
    text: theme === "dark" ? "#FFFFFF" : themeColors.text,
    lightWhite: "#FFFFFF",
    gray: theme === "dark" ? "#CCCCCC" : themeColors.gray || "#888888",
    muted: theme === "dark" ? "#AAAAAA" : themeColors.muted || "#999999",
  }


  const styles = StyleSheet.create({
    container: {
      width: "100%",
      paddingTop: 10,
    },
    headerContainer: {
      marginHorizontal: 12,
      marginBottom: -15,
    },
    welcomeTxt: {
      fontFamily: "bold",
      fontSize: SIZES.xxLarge - 6,
      color: colors.text,
      marginBottom: 4,
    },
    subtitleTxt: {
      fontFamily: "medium",
      fontSize: SIZES.large,
      color: colors.primary,
      marginBottom: 12,
    },
    descriptionTxt: {
      fontFamily: "regular",
      fontSize: SIZES.medium - 2,
      color: colors.text,
      lineHeight: 22,
      opacity: 0.8,
    },
    highlightText: {
      fontFamily: "semibold",
      color: colors.primary,
    },
    featureContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginHorizontal: 12,
      marginTop: 5,
      marginBottom: 10,
    },
    featureItem: {
      alignItems: "center",
      backgroundColor: theme === "dark" ? "rgba(33, 175, 133, 0.15)" : "rgba(0,0,0,0.03)",
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: SIZES.small,
      borderWidth: 1,
      borderColor: theme === "dark" ? "rgba(33, 175, 133, 0.3)" : "rgba(0,0,0,0.05)",
      width: "31%",
    },
    featureText: {
      fontFamily: "medium",
      fontSize: SIZES.small,
      color: colors.text,
      marginTop: 4,
    },
    gradientBanner: {
      marginHorizontal: 12,
      borderRadius: SIZES.medium,
      padding: 15,
      marginBottom: 15,
      ...SHADOWS.medium,
    },
    bannerText: {
      fontFamily: "bold",
      fontSize: SIZES.medium,
      color: colors.lightWhite,
      marginBottom: 5,
    },
    bannerSubText: {
      fontFamily: "regular",
      fontSize: SIZES.small,
      color: colors.lightWhite,
      opacity: 0.9,
    },
  })

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.welcomeTxt}>DecorMate</Text>
        <Text style={styles.subtitleTxt}>Transform Your Living Space</Text>
      </View>


      {/* Feature Icons */}
      <View style={styles.featureContainer}>
        {/* AR Feature */}
        <TouchableOpacity style={styles.featureItem} activeOpacity={0.7} onPress={() => router.push("/(tabs)/ai")}>
          <MaterialCommunityIcons name="augmented-reality" size={22} color={colors.primary} />
          <Text style={styles.featureText}>AR</Text>
        </TouchableOpacity>

        {/* AI Feature */}
        <TouchableOpacity
          style={styles.featureItem}
          activeOpacity={0.7}
          onPress={() => router.push("/(tabs)/ai")}
        >
          <FontAwesome5 name="robot" size={20} color={colors.primary} />
          <Text style={styles.featureText}>AI</Text>
        </TouchableOpacity>

        {/* Decor Feature */}
        <TouchableOpacity style={styles.featureItem} activeOpacity={0.7} onPress={() => router.push("/search")}>
          <MaterialCommunityIcons name="palette" size={22} color={colors.primary} />
          <Text style={styles.featureText}>Decor</Text>
        </TouchableOpacity>
      </View>

    </View>
  )
}

export default Welcome
