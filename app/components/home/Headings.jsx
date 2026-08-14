"use client"
import { StyleSheet, Text, View, TouchableOpacity } from "react-native"
import { SIZES } from "../../constants/index"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { router } from "expo-router"
import { useTheme } from "../../../context/themeContext"

export default function Headings({ showVerticalView, onToggleView }) {
  const navigation = useNavigation()
  const { colors, theme } = useTheme()

  // Define banner colors based on theme
  const bannerColor = theme === "dark" ? "#21AF85" : "#1d4e4f"

  const handlePress = () => {
    router.push("/all-products")
  }

  const styles = StyleSheet.create({
    container: {
      marginTop: 90,
      marginBottom: 26,
    },
    banner: {
      backgroundColor: bannerColor,
      borderRadius: 12,
      padding: 16,
      marginHorizontal: 12,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3,
      elevation: 3,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    headerTitle: {
      fontFamily: "semibold",
      fontSize: SIZES.xLarge - 2,
      color: "#FFFFFF", // White text for better contrast on the colored banner
    },
    headerButtons: {
      flexDirection: "row",
      alignItems: "center",
      gap: SIZES.small,
    },
    toggleButton: {
      padding: SIZES.xSmall,
      borderRadius: SIZES.small,
      backgroundColor: "rgba(255, 255, 255, 0.2)",
    },
    gridButton: {
      padding: SIZES.xSmall,
    },
  })

  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Products</Text>
          <View style={styles.headerButtons}>
            <TouchableOpacity 
              style={styles.toggleButton} 
              onPress={onToggleView}
              activeOpacity={0.7}
            >
              <Ionicons 
                name={showVerticalView ? "list" : "grid"} 
                size={20} 
                color="#FFFFFF" 
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePress} style={styles.gridButton}>
              <Ionicons name="grid" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  )
}

