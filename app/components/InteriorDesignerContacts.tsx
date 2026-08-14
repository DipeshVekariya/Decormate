"use client"

import type React from "react"
import { useEffect, useRef } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  ScrollView,
  Animated,
  Easing,
  Dimensions,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useThemeColors } from "./theme/theme-utils"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useTheme } from "./theme/ThemeProvider"

interface DesignerProps {
  onClose: () => void
}

interface Designer {
  name: string
  specialty: string
  experience: string
  rating: number
  phone: string
  email: string
  website: string
  image: string
}

const { width } = Dimensions.get("window")

const InteriorDesignerContacts: React.FC<DesignerProps> = ({ onClose }) => {
  const colors = useThemeColors()
  const { theme } = useTheme()
  const insets = useSafeAreaInsets()

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(100)).current

  // Animation values for each designer card
  const designerAnims = useRef([new Animated.Value(0), new Animated.Value(0), new Animated.Value(0)]).current

  useEffect(() => {
    // Reset animations
    fadeAnim.setValue(0)
    slideAnim.setValue(100)
    designerAnims.forEach((anim) => anim.setValue(0))

    // Start entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
    ]).start()

    // Staggered animation for designer cards
    Animated.stagger(
      150,
      designerAnims.map((anim) =>
        Animated.timing(anim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
          easing: Easing.out(Easing.back(1.5)),
        }),
      ),
    ).start()
  }, [])

  const designers: Designer[] = [
    {
      name: "Alex Morgan",
      specialty: "Modern Minimalist",
      experience: "12 years",
      rating: 4.9,
      phone: "+1 (555) 123-4567",
      email: "alex@designstudio.com",
      website: "www.alexmorgandesign.com",
      image:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=crop&w=634&q=80",
    },
    {
      name: "Jordan Taylor",
      specialty: "Scandinavian & Contemporary",
      experience: "8 years",
      rating: 4.7,
      phone: "+1 (555) 987-6543",
      email: "jordan@interiorcraft.com",
      website: "www.jordantaylordesigns.com",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=634&q=80",
    },
    {
      name: "Riley Johnson",
      specialty: "Industrial & Urban",
      experience: "15 years",
      rating: 4.8,
      phone: "+1 (555) 456-7890",
      email: "riley@urbanspaces.com",
      website: "www.rileyjohnsondesign.com",
      image:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-1.2.1&auto=format&fit=crop&w=634&q=80",
    },
  ]

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`)
  }

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`)
  }

  const handleWebsite = (website: string) => {
    Linking.openURL(`https://${website}`)
  }

  const handleCloseWithAnimation = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 50,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose()
    })
  }

  // Use the teal color for the header in light mode
  const tealColor = "#1D4E4F"
  const headerColor = theme === "dark" ? "#26B980" : tealColor

  // Set specific colors based on theme
  const containerBg = theme === "dark" ? "#121212" : colors.background
  const cardBg = theme === "dark" ? "#2A2E37" : colors.card
  const cardBorder = theme === "dark" ? "#3A3E47" : colors.border
  const textColor = theme === "dark" ? "white" : colors.text
  const secondaryTextColor = theme === "dark" ? "#A0A0A0" : colors.textSecondary
  const dividerColor = theme === "dark" ? "#3A3E47" : colors.border
  const contactBtnBg = theme === "dark" ? "#1A3A30" : headerColor + "15"
  const contactTextColor = theme === "dark" ? "#26B980" : headerColor

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: containerBg,
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View
        style={[
          styles.header,
          {
            backgroundColor: headerColor,
            paddingTop: insets.top,
          },
        ]}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Interior Designers</Text>
          <TouchableOpacity
            onPress={handleCloseWithAnimation}
            style={styles.closeButton}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          >
            <Ionicons name="close" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <Animated.Text
          style={[
            styles.intro,
            {
              color: textColor,
              opacity: fadeAnim,
              transform: [
                {
                  translateY: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            },
          ]}
        >
          Connect with professional interior designers to transform your space. Our network includes experts in various
          design styles.
        </Animated.Text>

        {designers.map((designer, index) => (
          <Animated.View
            key={index}
            style={[
              styles.designerCard,
              {
                backgroundColor: cardBg,
                borderColor: cardBorder,
                opacity: designerAnims[index],
                transform: [
                  {
                    translateX: designerAnims[index].interpolate({
                      inputRange: [0, 1],
                      outputRange: [100, 0],
                    }),
                  },
                  {
                    scale: designerAnims[index].interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.8, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.designerHeader}>
              <Image source={{ uri: designer.image }} style={styles.designerImage} />
              <View style={styles.designerInfo}>
                <Text style={[styles.designerName, { color: textColor }]}>{designer.name}</Text>
                <Text style={[styles.designerSpecialty, { color: headerColor }]}>{designer.specialty}</Text>
                <View style={styles.ratingContainer}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Ionicons
                      key={star}
                      name={
                        star <= Math.floor(designer.rating)
                          ? "star"
                          : star <= designer.rating
                            ? "star-half"
                            : "star-outline"
                      }
                      size={16}
                      color="#FFD700"
                      style={{ marginRight: 2 }}
                    />
                  ))}
                  <Text style={[styles.ratingText, { color: secondaryTextColor }]}>
                    {designer.rating} • {designer.experience}
                  </Text>
                </View>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: dividerColor }]} />

            <View style={styles.contactOptions}>
              <TouchableOpacity
                style={[styles.contactButton, { backgroundColor: contactBtnBg }]}
                onPress={() => handleCall(designer.phone)}
              >
                <Ionicons name="call-outline" size={18} color={contactTextColor} />
                <Text style={[styles.contactText, { color: contactTextColor }]}>Call</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.contactButton, { backgroundColor: contactBtnBg }]}
                onPress={() => handleEmail(designer.email)}
              >
                <Ionicons name="mail-outline" size={18} color={contactTextColor} />
                <Text style={[styles.contactText, { color: contactTextColor }]}>Email</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.contactButton, { backgroundColor: contactBtnBg }]}
                onPress={() => handleWebsite(designer.website)}
              >
                <Ionicons name="globe-outline" size={18} color={contactTextColor} />
                <Text style={[styles.contactText, { color: contactTextColor }]}>Website</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        ))}

        <Animated.View
          style={[
            styles.disclaimer,
            {
              opacity: fadeAnim.interpolate({
                inputRange: [0, 0.7, 1],
                outputRange: [0, 0.5, 1],
              }),
            },
          ]}
        >
          <Text style={[styles.disclaimerText, { color: secondaryTextColor }]}>
            Note: These are sample profiles. Contact information is for demonstration purposes only.
          </Text>
        </Animated.View>

        {/* Add extra padding at the bottom for safe area */}
        <View style={{ height: insets.bottom + 20 }} />
      </ScrollView>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 15,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "white",
  },
  closeButton: {
    padding: 5,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  intro: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
    textAlign: "center",
  },
  designerCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    overflow: "hidden",
  },
  designerHeader: {
    flexDirection: "row",
    marginBottom: 12,
  },
  designerImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  designerInfo: {
    marginLeft: 16,
    flex: 1,
    justifyContent: "center",
  },
  designerName: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  designerSpecialty: {
    fontSize: 14,
    marginBottom: 6,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    marginLeft: 4,
    fontSize: 12,
  },
  divider: {
    height: 1,
    width: "100%",
    marginVertical: 12,
  },
  contactOptions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  contactButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 4,
  },
  contactText: {
    marginLeft: 6,
    fontWeight: "500",
  },
  disclaimer: {
    marginTop: 8,
    marginBottom: 24,
    padding: 12,
  },
  disclaimerText: {
    fontSize: 12,
    textAlign: "center",
    fontStyle: "italic",
  },
})

export default InteriorDesignerContacts

