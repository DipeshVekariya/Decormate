"use client"

import React from "react"
import { View, Text, StyleSheet, Animated } from "react-native"
import { useThemeColors } from "./theme/theme-utils"
import { Ionicons } from "@expo/vector-icons"

// Define proper TypeScript interface for props
interface MessageProps {
  text: string
  sender: string
}

const Message: React.FC<MessageProps> = ({ text, sender }) => {
  const colors = useThemeColors()
  const [fadeAnim] = React.useState(new Animated.Value(0))

  React.useEffect(() => {
    // Enhanced animation with spring physics for more natural feel
    Animated.spring(fadeAnim, {
      toValue: 1,
      friction: 8,
      tension: 50,
      useNativeDriver: true,
    }).start()
  }, [])

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [
          {
            translateY: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [sender === "user" ? 20 : -20, 0],
            }),
          },
          {
            scale: fadeAnim.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0.8, 1.05, 1],
            }),
          },
        ],
      }}
    >
      <View style={styles.messageRow}>
        {sender === "bot" && (
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Ionicons name="home" size={16} color="white" />
          </View>
        )}

        <View
          style={[
            styles.messageContainer,
            sender === "user"
              ? [styles.userMessage, { backgroundColor: colors.primary }]
              : [styles.botMessage, { backgroundColor: colors.card, borderColor: colors.border }],
          ]}
        >
          <Text style={[styles.messageText, sender === "user" ? styles.userMessageText : { color: colors.text }]}>
            {text}
          </Text>
        </View>

        {sender === "user" && (
          <View style={[styles.avatar, { backgroundColor: colors.accent }]}>
            <Ionicons name="person" size={16} color="white" />
          </View>
        )}
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  messageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 4,
  },
  messageContainer: {
    maxWidth: "75%",
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "transparent",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    transform: [{ scale: 1 }], // Add this for the animation base
  },
  userMessage: {
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
    marginLeft: 40,
  },
  botMessage: {
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
    marginRight: 40,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageText: {
    color: "white",
    fontSize: 16,
    lineHeight: 22,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 8,
  },
})

export default Message

