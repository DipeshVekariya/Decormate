"use client"

import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, Image, Dimensions } from "react-native"
import { router } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { LinearGradient } from "expo-linear-gradient"
import Carousel from "react-native-reanimated-carousel"
import { useRef, useState } from "react"

const { width, height } = Dimensions.get("window")

// Define a type for the carousel ref
type CarouselRef = {
  scrollTo?: (index: number) => void
  goToIndex?: (index: number) => void
  snapToItem?: (index: number) => void
  // Add other potential methods here
}

export default function WelcomeScreen() {
  // Array of background images
  const backgroundImages = [
    require("../assets/images/1.jpg"),
    require("../assets/images/2.jpg"),
    require("../assets/images/3.jpg"),
    require("../assets/images/4.jpg"),
    require("../assets/images/5.jpg"),
    require("../assets/images/6.jpg"),
    require("../assets/images/7.jpg"),
  ]

  // Properly type the ref
  const carouselRef = useRef<CarouselRef | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)

  // Function to handle indicator press with proper type annotation
  const goToSlide = (index: number): void => {
    if (carouselRef.current) {
      // Different ways to try accessing the scroll method
      if (typeof carouselRef.current.scrollTo === "function") {
        carouselRef.current.scrollTo(index)
      } else if (carouselRef.current.goToIndex && typeof carouselRef.current.goToIndex === "function") {
        carouselRef.current.goToIndex(index)
      } else if (carouselRef.current.snapToItem && typeof carouselRef.current.snapToItem === "function") {
        carouselRef.current.snapToItem(index)
      }
    }
  }

  return (
    <View style={styles.container}>
      {/* Background Carousel */}
      <View style={styles.carouselContainer}>
        <Carousel
          ref={carouselRef as any} // Type assertion to avoid complex typing issues
          width={width}
          height={height}
          autoPlay
          autoPlayInterval={5000}
          data={backgroundImages}
          scrollAnimationDuration={1000}
          loop
          onProgressChange={(offsetProgress: number, absoluteProgress?: number) => {
            if (absoluteProgress !== undefined) {
              setCurrentIndex(Math.round(absoluteProgress % backgroundImages.length))
            }
          }}
          renderItem={({ item }) => <Image source={item} style={styles.backgroundImage} />}
        />
      </View>

      {/* Overlay Gradient */}
      <LinearGradient colors={["rgba(0,0,0,0.1)", "rgba(0,0,0,0.7)"]} style={styles.overlay} />

      {/* Content */}
      <SafeAreaView style={styles.contentLayer}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>DecorMate</Text>
            <View style={styles.subtitleContainer}>
              <Text style={styles.subtitle}>Design, Visualize & Personalize – The Future of Home Decor is Here!</Text>
            </View>
          </View>

          <View style={styles.spacer} />

          {/* Carousel Indicators */}
          <View style={styles.indicatorContainer}>
            {backgroundImages.map((_, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.indicator, currentIndex === index && styles.activeIndicator]}
                onPress={() => goToSlide(index)}
              />
            ))}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.primaryButton} onPress={() => router.push("./signup")}>
              <Text style={styles.primaryButtonText}>Create Account</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={() => router.push("./login")}>
              <Text style={styles.secondaryButtonText}>Log In</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.textLink} onPress={() => router.push("/(tabs)")}>
              <Text style={styles.textLinkText}>Continue as Guest</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
      <StatusBar style="light" />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  carouselContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  backgroundImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  contentLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "space-between",
  },
  header: {
    marginTop: height * 0.1,
    alignItems: "center",
  },
  title: {
    fontSize: 48,
    fontWeight: "bold",
    color: "white",
    marginBottom: 16,
    fontFamily: "Inter-Bold",
    textShadow: "1px 1px 4px rgba(0, 0, 0, 0.5)",
    letterSpacing: 1,
  },
  subtitleContainer: {
    marginTop: 8,
    width: "80%",
  },
  subtitle: {
    fontSize: 18,
    color: "white",
    lineHeight: 26,
    fontFamily: "Inter-Regular",
    textAlign: "center",
    textShadow: "0.5px 0.5px 2px rgba(0, 0, 0, 0.5)",
  },
  spacer: {
    flex: 1,
  },
  indicatorContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    marginHorizontal: 4,
  },
  activeIndicator: {
    backgroundColor: "white",
    width: 20,
  },
  buttonContainer: {
    marginBottom: 40,
    width: "100%",
    alignItems: "center",
  },
  primaryButton: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: "center",
    width: "90%",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    fontFamily: "Inter-Bold",
    letterSpacing: 0.5,
  },
  secondaryButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderWidth: 1.5,
    borderColor: "#ffffff",
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: "center",
    width: "90%",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
    fontFamily: "Inter-SemiBold",
    letterSpacing: 0.5,
  },
  textLink: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  textLinkText: {
    fontSize: 16,
    color: "#ffffff",
    fontWeight: "500",
    fontFamily: "Inter-Medium",
    textDecorationLine: "underline",
    textShadow: "0.5px 0.5px 2px rgba(0, 0, 0, 0.5)",
  },
})

