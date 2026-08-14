"use client"

import type React from "react"
import { useEffect, useRef } from "react"
import { View, Text, Modal, TouchableOpacity, StyleSheet, Dimensions, Animated, Easing } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../../../context/themeContext"

interface DevelopmentPopupProps {
  visible: boolean
  onClose: () => void
  featureName: string
}

const { width } = Dimensions.get("window")

const DevelopmentPopup: React.FC<DevelopmentPopupProps> = ({ visible, onClose, featureName }) => {
  const { colors: themeColors, theme } = useTheme()

  // Map our theme colors to match the chatbot theme structure
  const colors = {
    primary: theme === "dark" ? "#21AF85" : themeColors.primary,
    text: theme === "dark" ? "#FFFFFF" : themeColors.text || "#333333",
    textSecondary: theme === "dark" ? "#CCCCCC" : "#666666",
    card: theme === "dark" ? "#2A2A2A" : "#FFFFFF",
  }

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.8)).current
  const rotateAnim = useRef(new Animated.Value(0)).current
  const iconScaleAnim = useRef(new Animated.Value(0.5)).current
  const iconRotateAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (visible) {
      // Reset animations
      fadeAnim.setValue(0)
      scaleAnim.setValue(0.8)
      rotateAnim.setValue(0)
      iconScaleAnim.setValue(0.5)
      iconRotateAnim.setValue(0)

      // Start entrance animations
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
          easing: Easing.out(Easing.sin),
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
          easing: Easing.elastic(1.1),
        }),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
          easing: Easing.out(Easing.sin),
        }),
      ]).start()

      // Icon animation
      Animated.sequence([
        Animated.timing(iconScaleAnim, {
          toValue: 1.2,
          duration: 400,
          useNativeDriver: true,
          easing: Easing.elastic(1.2),
        }),
        Animated.timing(iconScaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start()

      // Rotate the gear icon
      Animated.loop(
        Animated.timing(iconRotateAnim, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: true,
          easing: Easing.linear,
        }),
      ).start()
    }
  }, [visible])

  const handleClose = () => {
    // Exit animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose()
    })
  }

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "2deg"],
  })

  const iconRotate = iconRotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  })

  return (
    <Modal transparent={true} visible={visible} animationType="none" onRequestClose={handleClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={handleClose}>
        <Animated.View
          style={[
            styles.container,
            {
              backgroundColor: colors.card,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }, { rotate }],
            },
          ]}
        >
          <TouchableOpacity
            onPress={handleClose}
            style={styles.closeButton}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          >
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>

          <View style={styles.iconContainer}>
            <Animated.View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: colors.primary + "20",
                  transform: [{ scale: iconScaleAnim }],
                },
              ]}
            >
              <Animated.View style={{ transform: [{ rotate: iconRotate }] }}>
                <Ionicons name="construct-outline" size={40} color={colors.primary} />
              </Animated.View>
            </Animated.View>
          </View>

          <Animated.Text
            style={[
              styles.title,
              {
                color: colors.text,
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
            Feature in Development
          </Animated.Text>

          <Animated.Text
            style={[
              styles.description,
              {
                color: colors.textSecondary,
                opacity: fadeAnim.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0, 0.7, 1],
                }),
                transform: [
                  {
                    translateY: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [30, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            The <Text style={{ fontWeight: "bold", color: colors.primary }}>{featureName}</Text> feature is currently
            under development and will be available soon. We're working hard to bring you the best experience possible!
          </Animated.Text>

          <Animated.View
            style={{
              width: "100%",
              opacity: fadeAnim.interpolate({
                inputRange: [0, 0.7, 1],
                outputRange: [0, 0.5, 1],
              }),
              transform: [
                {
                  translateY: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            }}
          >
            <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]} onPress={handleClose}>
              <Text style={styles.buttonText}>Got it</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: width * 0.85,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    position: "relative",
  },
  closeButton: {
    position: "absolute",
    top: 12,
    right: 12,
    padding: 8,
    zIndex: 10,
  },
  iconContainer: {
    marginTop: 20,
    marginBottom: 20,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 24,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
    width: "100%",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
})

export default DevelopmentPopup
