"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
  StatusBar,
  Easing,
  Modal,
  Image,
} from "react-native"
import { router } from "expo-router"
import { useNavigation } from "@react-navigation/native"
import type { NativeStackNavigationProp } from "@react-navigation/native-stack"
import { useThemeColors } from "./theme/theme-utils"
import DekorToggle from "./DekorToggle"
import { Ionicons } from "@expo/vector-icons"
import { SafeAreaView } from "react-native-safe-area-context"
import { GestureHandlerRootView, ScrollView as GestureScrollView } from "react-native-gesture-handler"
import TitlePopup from "./TitlePopup"
import DevelopmentPopup from "./DevelopmentPopup"
import InteriorDesignerContacts from "./InteriorDesignerContacts"
import { chatStorage } from "../../utils/storage"

// Define the navigation type
type RootStackParamList = {
  Home: undefined
  Chat: undefined
}

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Home">

const { width } = Dimensions.get("window")

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>()
  const colors = useThemeColors()
  const [hasChatHistory, setHasChatHistory] = useState(false)

  // State for popups
  const [titlePopupVisible, setTitlePopupVisible] = useState(false)
  const [developmentPopupVisible, setDevelopmentPopupVisible] = useState(false)
  const [developmentFeature, setDevelopmentFeature] = useState("")
  const [designerContactsVisible, setDesignerContactsVisible] = useState(false)

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(50)).current
  const scaleAnim = useRef(new Animated.Value(0.9)).current
  const bounceAnim = useRef(new Animated.Value(0)).current

  // Function to create a continuous bouncing animation
  const startBounceAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
          easing: Easing.elastic(1),
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.delay(5000), // Wait 5 seconds before bouncing again
      ]),
    ).start()
  }

  useEffect(() => {
    // Check if there's chat history
    setHasChatHistory(chatStorage.hasChat())

    // Start animations when component mounts
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start()

    // Start the bounce animation for the header
    startBounceAnimation()
  }, [])

  // Check for chat history when screen is focused
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      setHasChatHistory(chatStorage.hasChat())
    })

    return unsubscribe
  }, [navigation])

  const showDevelopmentPopup = (featureName: string) => {
    setDevelopmentFeature(featureName)
    setDevelopmentPopupVisible(true)
  }

  const features = [
    {
      icon: "chatbubble-ellipses",
      title: "Design Consultation",
      description: "Get expert advice on your interior design questions instantly.",
    },
    {
      icon: "image",
      title: "Room Analysis",
      description: "Upload photos of your space for personalized recommendations.",
    },
    {
      icon: "color-palette",
      title: "Style Matching",
      description: "Discover furniture and decor that matches your aesthetic.",
    },
    {
      icon: "cube",
      title: "3D Visualization",
      description: "See how new pieces will look in your space before buying.",
    },
  ]

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle={colors.text === "#F5F6FA" ? "light-content" : "dark-content"} />

        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.primary }]}>
          <TouchableOpacity onPress={() => setTitlePopupVisible(true)} activeOpacity={0.7}>
            <Animated.View
              style={{
                transform: [
                  {
                    scale: bounceAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.1],
                    }),
                  },
                ],
              }}
            >
              <Text style={styles.title}>D.E.K.O.R</Text>
              <View style={styles.clickIndicator}>
                <Text style={styles.clickIndicatorText}>Click to learn more</Text>
              </View>
            </Animated.View>
          </TouchableOpacity>
          <DekorToggle />
        </View>

        <GestureScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={true}
          overScrollMode="always"
        >
          {/* Hero Section */}
          <Animated.View
            style={[
              styles.heroSection,
              {
                backgroundColor: colors.primary,
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
              },
            ]}
          >
            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>Transform Your Space</Text>
              <Text style={styles.heroSubtitle}>AI-powered interior design assistant</Text>

              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: colors.secondary }]}
                onPress={() => router.push("/chat")}
                activeOpacity={0.8}
              >
                <Text style={styles.buttonText}>{hasChatHistory ? "Continue Your Chat" : "Start Designing"}</Text>
                <Ionicons name="arrow-forward" size={18} color="white" />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Features Section */}
          <View style={styles.sectionTitle}>
            <Text style={[styles.sectionTitleText, { color: colors.text }]}>Smart Features</Text>
            <View style={[styles.titleUnderline, { backgroundColor: colors.primary }]} />
          </View>

          <View style={styles.featuresContainer}>
            {features.map((feature, index) => (
              <TouchableOpacity
                key={index}
                activeOpacity={0.7}
                onPress={() => {
                  if (feature.title === "Design Consultation") {
                    setDesignerContactsVisible(true)
                  } else {
                    showDevelopmentPopup(feature.title)
                  }
                }}
              >
                <Animated.View
                  style={[
                    styles.featureCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      opacity: fadeAnim,
                      transform: [
                        {
                          translateY: slideAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, 30 + index * 10],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.iconCircle,
                      { backgroundColor: index % 2 === 0 ? colors.primary : colors.secondary },
                    ]}
                  >
                    <Ionicons name={feature.icon as any} size={24} color="white" />
                  </View>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>{feature.title}</Text>
                  <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
                    {feature.description}
                  </Text>
                </Animated.View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Testimonials/Examples Section */}
          <View style={styles.sectionTitle}>
            <Text style={[styles.sectionTitleText, { color: colors.text }]}>Design Inspiration</Text>
            <View style={[styles.titleUnderline, { backgroundColor: colors.primary }]} />
          </View>

          <GestureScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.inspirationContainer}
          >
            {[1, 2, 3].map((item) => (
              <TouchableOpacity
                key={item}
                activeOpacity={0.7}
                onPress={() => showDevelopmentPopup("Design Inspiration Gallery")}
              >
                <Animated.View
                  style={[
                    styles.inspirationCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      opacity: fadeAnim,
                      transform: [{ scale: scaleAnim }],
                    },
                  ]}
                >
                  <View style={styles.inspirationImageContainer}>
                    <Image 
                      source={
                        item === 1 ? require("../../assets/images/img1.jpg") :
                        item === 2 ? require("../../assets/images/img2.jpg") :
                        require("../../assets/images/img3.jpg")
                      }
                      style={styles.inspirationImage}
                      resizeMode="cover"
                    />
                  </View>
                  <Text style={[styles.inspirationTitle, { color: colors.text }]}>
                    {item === 1 ? "Modern Living" : item === 2 ? "Cozy Bedroom" : "Minimalist Kitchen"}
                  </Text>
                </Animated.View>
              </TouchableOpacity>
            ))}
          </GestureScrollView>

          {/* Call to Action */}
          <View style={[styles.ctaSection, { backgroundColor: colors.primary }]}>
            <Text style={styles.ctaText}>Ready to transform your space?</Text>
            <TouchableOpacity
              style={[styles.secondaryButton, { backgroundColor: "white" }]}
              onPress={() => router.push("/chat")}
              activeOpacity={0.8}
            >
              <Text style={[styles.secondaryButtonText, { color: colors.primary }]}>
                {hasChatHistory ? "Continue Chat" : "Chat with AI"}
              </Text>
            </TouchableOpacity>
          </View>
        </GestureScrollView>

        {/* Footer */}
        <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            © 2025 D.E.K.O.R • Powered by TensorFlow & GPT-4o-mini
          </Text>
        </View>

        {/* Popups */}
        <TitlePopup visible={titlePopupVisible} onClose={() => setTitlePopupVisible(false)} />
        <DevelopmentPopup
          visible={developmentPopupVisible}
          onClose={() => setDevelopmentPopupVisible(false)}
          featureName={developmentFeature}
        />

        {/* Interior Designer Contacts Modal */}
        <Modal
          visible={designerContactsVisible}
          animationType="slide"
          onRequestClose={() => setDesignerContactsVisible(false)}
        >
          <InteriorDesignerContacts onClose={() => setDesignerContactsVisible(false)} />
        </Modal>
      </SafeAreaView>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 20 : 20,
    paddingBottom: 15,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "white",
    letterSpacing: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  heroSection: {
    margin: 20,
    borderRadius: 20,
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    padding: 25,
  },
  heroContent: {
    alignItems: "center",
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    marginBottom: 10,
  },
  heroSubtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.9)",
    textAlign: "center",
    marginBottom: 25,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    marginRight: 8,
    fontSize: 16,
  },
  sectionTitle: {
    marginTop: 30,
    marginBottom: 20,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  sectionTitleText: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 8,
  },
  titleUnderline: {
    width: 40,
    height: 3,
    borderRadius: 2,
  },
  featuresContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  featureCard: {
    width: width > 600 ? (width - 60) / 2 : (width - 50) / 2,
    padding: 20,
    marginBottom: 15,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
  },
  featureDescription: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
  inspirationContainer: {
    paddingHorizontal: 15,
  },
  inspirationCard: {
    width: 200,
    marginHorizontal: 5,
    borderRadius: 16,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderWidth: 1,
  },
  inspirationImageContainer: {
    height: 150,
    width: "100%",
  },
  inspirationImage: {
    height: "100%",
    width: "100%",
  },
  inspirationTitle: {
    fontSize: 14,
    fontWeight: "bold",
    padding: 10,
    textAlign: "center",
  },
  ctaSection: {
    margin: 20,
    padding: 25,
    borderRadius: 20,
    alignItems: "center",
  },
  ctaText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "white",
    marginBottom: 15,
    textAlign: "center",
  },
  secondaryButton: {
    backgroundColor: "white",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  secondaryButtonText: {
    fontWeight: "bold",
    fontSize: 16,
  },
  footer: {
    padding: 15,
    alignItems: "center",
    borderTopWidth: 1,
  },
  footerText: {
    fontSize: 12,
  },
  clickIndicator: {
    position: "absolute",
    top: 30,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  clickIndicatorText: {
    fontSize: 10,
    color: "rgba(255, 255, 255, 0.8)",
    fontStyle: "italic",
  },
})

export default HomeScreen

