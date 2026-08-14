"use client"
import React, { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Animated,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../../../context/themeContext"
import { COLORS, SIZES } from "../../constants"

const { width, height } = Dimensions.get("window")

interface Message {
  id: string
  text: string
  isUser: boolean
  timestamp: Date
}

const SimpleChatScreen: React.FC = () => {
  const { theme, colors } = useTheme()
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I'm your DecorMate AI assistant. How can I help you with your furniture and home decor needs today?",
      isUser: false,
      timestamp: new Date(),
    },
  ])
  const [inputText, setInputText] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const flatListRef = useRef<FlatList>(null)
  const fadeAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start()
  }, [])

  useEffect(() => {
    // Scroll to bottom when messages change
    if (flatListRef.current) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true })
      }, 100)
    }
  }, [messages])

  const handleSendMessage = async () => {
    if (inputText.trim()) {
      const newMessage: Message = {
        id: Date.now().toString(),
        text: inputText.trim(),
        isUser: true,
        timestamp: new Date(),
      }
      
      setMessages(prev => [...prev, newMessage])
      setInputText("")
      setIsTyping(true)

      // Simulate AI response
      setTimeout(() => {
        const responses = [
          "That's a great question! Let me help you find the perfect furniture for your space.",
          "I'd be happy to assist you with that! What style are you looking for?",
          "Based on your needs, I can suggest some excellent options. What's your budget range?",
          "I understand you're looking for furniture. Let me recommend some products that would work well for you.",
          "That sounds interesting! I can help you explore different furniture styles and options.",
        ]
        
        const randomResponse = responses[Math.floor(Math.random() * responses.length)]
        
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: randomResponse,
          isUser: false,
          timestamp: new Date(),
        }
        
        setMessages(prev => [...prev, aiMessage])
        setIsTyping(false)
      }, 1500)
    }
  }

  const renderMessage = ({ item }: { item: Message }) => (
    <Animated.View
      style={[
        styles.messageContainer,
        item.isUser ? styles.userMessage : styles.botMessage,
      ]}
    >
      <View
        style={[
          styles.messageBubble,
          {
            backgroundColor: item.isUser ? colors.primary : colors.cardBackground,
            borderColor: colors.gray2,
          },
        ]}
      >
        <Text
          style={[
            styles.messageText,
            {
              color: item.isUser ? COLORS.white : colors.text,
            },
          ]}
        >
          {item.text}
        </Text>
        <Text
          style={[
            styles.timestamp,
            {
              color: item.isUser ? "rgba(255,255,255,0.7)" : colors.gray2,
            },
          ]}
        >
          {item.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </Text>
      </View>
    </Animated.View>
  )

  const renderTypingIndicator = () => (
    <View style={[styles.messageContainer, styles.botMessage]}>
      <View
        style={[
          styles.messageBubble,
          {
            backgroundColor: colors.cardBackground,
            borderColor: colors.gray2,
          },
        ]}
      >
        <View style={styles.typingContainer}>
          <View style={[styles.typingDot, { backgroundColor: colors.gray2 }]} />
          <View style={[styles.typingDot, { backgroundColor: colors.gray2 }]} />
          <View style={[styles.typingDot, { backgroundColor: colors.gray2 }]} />
        </View>
      </View>
    </View>
  )

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <StatusBar
          barStyle={theme === "dark" ? "light-content" : "dark-content"}
          backgroundColor={colors.background}
        />
        
        {/* Header */}
        <View
          style={[
            styles.header,
            {
              backgroundColor: colors.tabBarBackground,
              borderBottomColor: colors.gray2,
            },
          ]}
        >
          <View style={styles.headerContent}>
            <View style={[styles.botAvatar, { backgroundColor: colors.primary }]}>
              <Ionicons name="chatbubble-ellipses" size={24} color={COLORS.white} />
            </View>
            <View style={styles.headerText}>
              <Text style={[styles.botName, { color: colors.text }]}>DecorMate AI</Text>
              <Text style={[styles.botStatus, { color: colors.gray2 }]}>Online</Text>
            </View>
          </View>
        </View>

        {/* Messages */}
        <KeyboardAvoidingView
          style={styles.keyboardAvoidingView}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
        >
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messagesList}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={isTyping ? renderTypingIndicator : null}
          />

          {/* Input */}
          <View
            style={[
              styles.inputContainer,
              {
                backgroundColor: colors.tabBarBackground,
                borderTopColor: colors.gray2,
              },
            ]}
          >
            <View
              style={[
                styles.inputWrapper,
                {
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.gray2,
                },
              ]}
            >
              <TextInput
                style={[styles.textInput, { color: colors.text }]}
                placeholder="Type your message..."
                placeholderTextColor={colors.gray2}
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={500}
              />
              <TouchableOpacity
                style={[
                  styles.sendButton,
                  {
                    backgroundColor: inputText.trim() ? colors.primary : colors.gray2,
                  },
                ]}
                onPress={handleSendMessage}
                disabled={!inputText.trim()}
              >
                <Ionicons
                  name="send"
                  size={20}
                  color={COLORS.white}
                />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  botAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  botName: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 2,
  },
  botStatus: {
    fontSize: 14,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  messagesList: {
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  messageContainer: {
    marginBottom: 15,
  },
  userMessage: {
    alignItems: "flex-end",
  },
  botMessage: {
    alignItems: "flex-start",
  },
  messageBubble: {
    maxWidth: width * 0.75,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  timestamp: {
    fontSize: 12,
    marginTop: 4,
    alignSelf: "flex-end",
  },
  typingContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 2,
    opacity: 0.6,
  },
  inputContainer: {
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderTopWidth: 1,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderRadius: 25,
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 8,
    minHeight: 50,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: 8,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
})

export default SimpleChatScreen