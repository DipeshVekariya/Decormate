import type React from "react"
import { View, Text, Image, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useThemeColors } from "./theme/theme-utils"
import { useSafeAreaInsets } from "react-native-safe-area-context"

interface FurnitureDetailProps {
  item: {
    name: string
    description: string
    price: string
    image: string
  }
  onClose: () => void
}

const { width } = Dimensions.get("window")

const FurnitureDetailView: React.FC<FurnitureDetailProps> = ({ item, onClose }) => {
  const colors = useThemeColors()
  const insets = useSafeAreaInsets()

  // Simulated additional details
  const details = {
    dimensions: '36" W x 84" L x 32" H',
    materials: "Solid oak, premium upholstery",
    colors: ["Charcoal", "Navy Blue", "Beige"],
    deliveryTime: "2-3 weeks",
    warranty: "5 years limited warranty",
    rating: 4.7,
    reviews: 128,
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.primary,
            paddingTop: insets.top,
          },
        ]}
      >
        <Text style={styles.headerTitle}>Furniture Details</Text>
        <TouchableOpacity
          onPress={onClose}
          style={[styles.closeButton, { top: insets.top + 15 }]}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
        >
          <Ionicons name="close" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />

        <View style={styles.infoSection}>
          <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
          <Text style={[styles.price, { color: colors.price || colors.accent || "#3DD598" }]}>{item.price}</Text>

          <View style={styles.ratingContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Ionicons
                key={star}
                name={
                  star <= Math.floor(details.rating) ? "star" : star <= details.rating ? "star-half" : "star-outline"
                }
                size={18}
                color="#FFD700"
                style={{ marginRight: 2 }}
              />
            ))}
            <Text style={[styles.ratingText, { color: colors.textSecondary }]}>
              {details.rating} ({details.reviews} reviews)
            </Text>
          </View>

          <Text style={[styles.description, { color: colors.text }]}>{item.description}</Text>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Text style={[styles.sectionTitle, { color: colors.text }]}>Product Details</Text>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Dimensions:</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>{details.dimensions}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Materials:</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>{details.materials}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Available Colors:</Text>
            <View style={styles.colorOptions}>
              {details.colors.map((color, index) => (
                <View key={index} style={styles.colorOption}>
                  <View
                    style={[
                      styles.colorCircle,
                      {
                        backgroundColor: color === "Charcoal" ? "#333" : color === "Navy Blue" ? "#0A2463" : "#E8DCCA",
                      },
                    ]}
                  />
                  <Text style={[styles.colorName, { color: colors.text }]}>{color}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Delivery Time:</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>{details.deliveryTime}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Warranty:</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>{details.warranty}</Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={[styles.saveButton, { backgroundColor: colors.secondary }]} activeOpacity={0.8}>
              <Ionicons name="heart-outline" size={20} color="white" style={{ marginRight: 8 }} />
              <Text style={styles.buttonText}>Save</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.addToCartButton, { backgroundColor: colors.primary }]} activeOpacity={0.8}>
              <Ionicons name="cart-outline" size={20} color="white" style={{ marginRight: 8 }} />
              <Text style={styles.buttonText}>Add to Cart</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Add extra padding at the bottom for safe area */}
        <View style={{ height: insets.bottom + 20 }} />
      </ScrollView>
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
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "white",
  },
  closeButton: {
    position: "absolute",
    right: 15,
    padding: 8,
    zIndex: 10,
  },
  content: {
    flex: 1,
  },
  image: {
    width: width,
    height: width * 0.75,
  },
  infoSection: {
    padding: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  price: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  ratingText: {
    marginLeft: 5,
    fontSize: 14,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  divider: {
    height: 1,
    width: "100%",
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  detailRow: {
    marginBottom: 15,
  },
  detailLabel: {
    fontSize: 14,
    marginBottom: 5,
  },
  detailValue: {
    fontSize: 16,
  },
  colorOptions: {
    flexDirection: "row",
    marginTop: 5,
  },
  colorOption: {
    alignItems: "center",
    marginRight: 15,
  },
  colorCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  colorName: {
    fontSize: 12,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
  },
  addToCartButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 2,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
})

export default FurnitureDetailView

