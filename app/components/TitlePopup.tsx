"use client"

import type React from "react"
import { useEffect, useRef } from "react"
import { View, Text, Modal, TouchableOpacity, StyleSheet, Dimensions, Animated, Easing } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useThemeColors } from "./theme/theme-utils"
import { useSafeAreaInsets } from "react-native-safe-area-context"

interface TitlePopupProps {
  visible: boolean
  onClose: () => void
}

const { width } = Dimensions.get("window")

const TitlePopup: React.FC<TitlePopupProps> = ({ visible, onClose }) => {
  const colors = useThemeColors()
  const insets = useSafeAreaInsets()

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.8)).current
  const translateYAnim = useRef(new Animated.Value(50)).current
  const letterAnimValues = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current

  useEffect(() => {
    if (visible) {
      // Reset animations
      fadeAnim.setValue(0)
      scaleAnim.setValue(0.8)
      translateYAnim.setValue(50)
      letterAnimValues.forEach((anim) => anim.setValue(0))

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
        Animated.timing(translateYAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
          easing: Easing.out(Easing.sin),
        }),
      ]).start()

      // Staggered animation for letters
      Animated.stagger(
        100,
        letterAnimValues.map((anim) =>
          Animated.timing(anim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.elastic(1.2),
          }),
        ),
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
      Animated.timing(translateYAnim, {
        toValue: 20,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose()
    })
  }

  return (
    <Modal transparent={true} visible={visible} animationType="none" onRequestClose={handleClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={handleClose}>
        <Animated.View
          style={[
            styles.container,
            {
              backgroundColor: colors.card,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }, { translateY: translateYAnim }],
            },
          ]}
        >
          <View style={[styles.header, { backgroundColor: colors.primary }]}>
            <Animated.Text style={[styles.title, { opacity: fadeAnim }]}>D.E.K.O.R</Animated.Text>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
              hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            >
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <Text style={[styles.meaning, { color: colors.text }]}>
              <Animated.Text
                style={[
                  styles.letter,
                  {
                    color: colors.primary,
                    transform: [
                      {
                        scale: letterAnimValues[0].interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.5, 1],
                        }),
                      },
                    ],
                  },
                ]}
              >
                D
              </Animated.Text>
              esign &
              <Animated.Text
                style={[
                  styles.letter,
                  {
                    color: colors.primary,
                    transform: [
                      {
                        scale: letterAnimValues[1].interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.5, 1],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {" "}
                E
              </Animated.Text>
              nvironment
              <Animated.Text
                style={[
                  styles.letter,
                  {
                    color: colors.primary,
                    transform: [
                      {
                        scale: letterAnimValues[2].interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.5, 1],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {" "}
                K
              </Animated.Text>
              nowledge
              <Animated.Text
                style={[
                  styles.letter,
                  {
                    color: colors.primary,
                    transform: [
                      {
                        scale: letterAnimValues[3].interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.5, 1],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {" "}
                O
              </Animated.Text>
              ptimization
              <Animated.Text
                style={[
                  styles.letter,
                  {
                    color: colors.primary,
                    transform: [
                      {
                        scale: letterAnimValues[4].interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.5, 1],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {" "}
                R
              </Animated.Text>
              esource
            </Text>

            <Animated.Text
              style={[
                styles.description,
                {
                  color: colors.textSecondary,
                  opacity: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 1],
                  }),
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
              Your AI-powered interior design assistant that helps transform your living spaces with personalized
              recommendations and expert advice.
            </Animated.Text>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <Animated.View
              style={[
                styles.featuresContainer,
                {
                  opacity: fadeAnim.interpolate({
                    inputRange: [0, 0.7, 1],
                    outputRange: [0, 0.5, 1],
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
              <View style={styles.featureItem}>
                <Ionicons name="bulb-outline" size={24} color={colors.primary} style={styles.featureIcon} />
                <Text style={[styles.featureText, { color: colors.text }]}>Smart Design Suggestions</Text>
              </View>

              <View style={styles.featureItem}>
                <Ionicons name="image-outline" size={24} color={colors.primary} style={styles.featureIcon} />
                <Text style={[styles.featureText, { color: colors.text }]}>Room Analysis</Text>
              </View>

              <View style={styles.featureItem}>
                <Ionicons name="color-palette-outline" size={24} color={colors.primary} style={styles.featureIcon} />
                <Text style={[styles.featureText, { color: colors.text }]}>Style Matching</Text>
              </View>
            </Animated.View>
          </View>

          <Animated.View
            style={{
              width: "100%",
              opacity: fadeAnim.interpolate({
                inputRange: [0, 0.8, 1],
                outputRange: [0, 0.8, 1],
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
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  header: {
    padding: 16,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    position: "relative",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
  },
  closeButton: {
    position: "absolute",
    right: 12,
    padding: 4,
  },
  content: {
    padding: 20,
  },
  meaning: {
    fontSize: 18,
    fontWeight: "500",
    marginBottom: 16,
    lineHeight: 26,
  },
  letter: {
    fontWeight: "bold",
    fontSize: 20,
  },
  description: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 20,
  },
  divider: {
    height: 1,
    width: "100%",
    marginVertical: 16,
  },
  featuresContainer: {
    marginTop: 8,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  featureIcon: {
    marginRight: 12,
  },
  featureText: {
    fontSize: 16,
  },
  button: {
    padding: 16,
    alignItems: "center",
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
})

export default TitlePopup

