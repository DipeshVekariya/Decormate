"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
  Animated,
  Dimensions,
  Modal,
  Alert,
  Keyboard,
  StatusBar,
  SafeAreaView,
  type KeyboardEvent,
} from "react-native"
import { Easing } from "react-native"
import { useNavigation } from "@react-navigation/native"
import type { NativeStackNavigationProp } from "@react-navigation/native-stack"
import axios from "axios"
import * as ImagePicker from "expo-image-picker"
import { Ionicons } from "@expo/vector-icons"
import { useThemeColors } from "./theme/theme-utils"
import Message from "./MessageBubble"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { GestureHandlerRootView, ScrollView as GestureScrollView } from "react-native-gesture-handler"
import FurnitureDetailView from "./FurnitureDetailView"
import FurnitureConsultation from "./FurnitureConsultation"
import TitlePopup from "./TitlePopup"
import DevelopmentPopup from "./DevelopmentPopup"
import {
  livingRoomFurniture,
  bedroomFurniture,
  kitchenFurniture,
  bathroomFurniture,
  type FurnitureSuggestion,
} from "./data/furnitureData"
import { chatStorage } from "../../utils/storage"
import ProductService, { type DatabaseProduct, type RoomAnalysisResponse, type ChatResponse } from "../services/productService"

// Define the navigation type
type RootStackParamList = {
  Home: undefined
  Chat: undefined
}

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Chat">

const { width, height } = Dimensions.get("window")
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || "http://10.0.0.225:5001"
const API_ENDPOINTS = {
  chat: `${API_BASE_URL}/furniture-chat`,
  analyzeRoom: `${API_BASE_URL}/analyze-room`,
  simpleChat: `${API_BASE_URL}/chat`
}

// Define enhanced message type
interface ChatMessage {
  text: string
  sender: string
  image?: string
  furniture?: FurnitureSuggestion[]
  // Enhanced properties for database integration
  databaseProducts?: DatabaseProduct[]
  roomAnalysis?: any
  productLinks?: string[]
  followUpSuggestions?: string[]
  queryType?: string
  metadata?: {
    aiProcessed?: boolean
    imageAnalyzed?: boolean
    timestamp?: string
  }
}

const WELCOME_MESSAGE: ChatMessage = {
  text: "Hello! I'm your D.E.K.O.R assistant. How can I help with your interior design today? Upload a photo of your room for personalized recommendations.",
  sender: "bot",
}

const ChatScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>()
  const colors = useThemeColors()
  const insets = useSafeAreaInsets() // Get safe area insets
  const [orientation, setOrientation] = useState<"portrait" | "landscape">(height > width ? "portrait" : "landscape")

  // State for popups
  const [titlePopupVisible, setTitlePopupVisible] = useState(false)
  const [developmentPopupVisible, setDevelopmentPopupVisible] = useState(false)
  const [developmentFeature, setDevelopmentFeature] = useState("")

  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamingText, setStreamingText] = useState("")
  const [loadingStatus, setLoadingStatus] = useState("")
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [image, setImage] = useState<string | null>(null)
  const [imageViewVisible, setImageViewVisible] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [keyboardHeight, setKeyboardHeight] = useState(0)
  const [keyboardVisible, setKeyboardVisible] = useState(false)
  const [furnitureModalVisible, setFurnitureModalVisible] = useState(false)
  const [selectedFurniture, setSelectedFurniture] = useState<FurnitureSuggestion[]>([])
  const [selectedFurnitureItem, setSelectedFurnitureItem] = useState<FurnitureSuggestion | null>(null)
  const [furnitureConsultationVisible, setFurnitureConsultationVisible] = useState(false)

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const bounceAnim = useRef(new Animated.Value(0)).current
  const letterAnims = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current
  const backButtonAnim = useRef(new Animated.Value(0)).current
  const searchButtonAnim = useRef(new Animated.Value(0)).current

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

  // Scroll view reference
  const scrollViewRef = useRef<GestureScrollView>(null)

  // Enhanced animations
  useEffect(() => {
    const savedMessages = chatStorage.getChatHistory()
    if (savedMessages.length > 0) {
      setMessages(savedMessages)
    }

    // Add orientation change listener
    const dimensionsChangeSubscription = Dimensions.addEventListener("change", ({ window }) => {
      const isPortrait = window.height > window.width
      setOrientation(isPortrait ? "portrait" : "landscape")

      // Scroll to bottom after orientation change
      setTimeout(() => {
        if (scrollViewRef.current) {
          scrollViewRef.current.scrollToEnd({ animated: false })
        }
      }, 100)
    })

    // Staggered entrance animation for the header elements
    Animated.sequence([
      // Fade in the header
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),

      // Animate the back button
      Animated.spring(backButtonAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),

      // Staggered animation for each letter in D.E.K.O.R
      Animated.stagger(
        80,
        letterAnims.map((anim) =>
          Animated.spring(anim, {
            toValue: 1,
            friction: 6,
            tension: 50,
            useNativeDriver: true,
          }),
        ),
      ),

      // Animate the search button
      Animated.spring(searchButtonAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start()

    // Start the bounce animation for the header
    startBounceAnimation()

    // Keyboard listeners for fixing the space between keyboard and input
    const keyboardDidShowListener = Keyboard.addListener("keyboardDidShow", (e: KeyboardEvent) => {
      setKeyboardHeight(e.endCoordinates.height)
      setKeyboardVisible(true)

      // Scroll to bottom when keyboard opens
      setTimeout(() => {
        if (scrollViewRef.current) {
          scrollViewRef.current.scrollToEnd({ animated: true })
        }
      }, 100)
    })

    const keyboardDidHideListener = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardHeight(0)
      setKeyboardVisible(false)
    })

    return () => {
      keyboardDidShowListener.remove()
      keyboardDidHideListener.remove()
      dimensionsChangeSubscription.remove()
    }
  }, [])

  // Scroll to bottom when messages change
  useEffect(() => {
    setTimeout(() => {
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollToEnd({ animated: true })
      }
    }, 200) // Increase timeout slightly for better reliability

    // Save chat history whenever messages change
    if (messages.length > 1) {
      chatStorage.saveChatHistory(messages)
    }
  }, [messages])

  // Scroll to bottom when image is selected
  useEffect(() => {
    if (image) {
      setTimeout(() => {
        if (scrollViewRef.current) {
          scrollViewRef.current.scrollToEnd({ animated: true })
        }
      }, 100)
    }
  }, [image])

  // Save chat history when navigating away
  const saveChatHistory = () => {
    chatStorage.saveChatHistory(messages)
    return true
  }

  // Handle back navigation with confirmation
  const handleBackNavigation = () => {
    saveChatHistory()
    navigation.goBack()
  }

  const showDevelopmentPopup = (featureName: string) => {
    setDevelopmentFeature(featureName)
    setDevelopmentPopupVisible(true)
  }

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()

    if (status !== "granted") {
      Alert.alert("Permission Required", "Please allow access to your photo library to upload images.")
      return
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    })

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImage(result.assets[0].uri)
    }
  }

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync()

    if (status !== "granted") {
      Alert.alert("Permission Required", "Please allow access to your camera to take photos.")
      return
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    })

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImage(result.assets[0].uri)
    }
  }

  const removeImage = () => {
    setImage(null)
  }

  const viewImage = (imageUri: string) => {
    setSelectedImage(imageUri)
    setImageViewVisible(true)
  }

  const viewFurnitureSuggestions = (furniture: FurnitureSuggestion[]) => {
    setSelectedFurniture(furniture)
    setFurnitureModalVisible(true)
  }

  const viewFurnitureDetail = (item: FurnitureSuggestion) => {
    setSelectedFurnitureItem(item)
  }

  // Function to detect room type from image (simulated)
  const detectRoomType = (imageUri: string): string => {
    // In a real app, this would use image recognition AI
    // For now, we'll randomly select a room type
    const roomTypes = ["living room", "bedroom", "kitchen", "bathroom"]
    return roomTypes[Math.floor(Math.random() * roomTypes.length)]
  }

  // Function to get furniture suggestions based on room type
  const getFurnitureSuggestions = (roomType: string): FurnitureSuggestion[] => {
    switch (roomType.toLowerCase()) {
      case "living room":
        return livingRoomFurniture
      case "bedroom":
        return bedroomFurniture
      case "kitchen":
        return kitchenFurniture
      case "bathroom":
        return bathroomFurniture
      default:
        return livingRoomFurniture
    }
  }

  const consultFurniture = (category?: string) => {
    setIsLoading(true)

    // Add user message
    const userMessage: ChatMessage = {
      text: category
        ? `I'm looking for ${category} furniture recommendations`
        : "Can you recommend some furniture for my home?",
      sender: "user",
    }

    setMessages((prevMessages) => [...prevMessages, userMessage])

    // Simulate AI processing
    setTimeout(() => {
      // Determine which furniture to show
      let furniture: FurnitureSuggestion[] = []
      let responseText = ""

      if (category) {
        switch (category.toLowerCase()) {
          case "living room":
            furniture = livingRoomFurniture
            responseText = "Here are some living room furniture recommendations that match modern design principles:"
            break
          case "bedroom":
            furniture = bedroomFurniture
            responseText = "I've selected these bedroom furniture pieces that would create a cozy and functional space:"
            break
          case "kitchen":
            furniture = kitchenFurniture
            responseText = "These kitchen furniture items would enhance both functionality and style:"
            break
          case "bathroom":
            furniture = bathroomFurniture
            responseText = "Consider these bathroom furniture pieces for a spa-like atmosphere:"
            break
          default:
            // Mix of recommendations
            furniture = [livingRoomFurniture[0], bedroomFurniture[0], kitchenFurniture[0]]
            responseText = `Here are some furniture recommendations for ${category}:`
        }
      } else {
        // If no category specified, provide a mix of top recommendations
        furniture = [livingRoomFurniture[0], bedroomFurniture[0], kitchenFurniture[0], bathroomFurniture[0]]
        responseText = "Here's a selection of our most popular furniture pieces across different room types:"
      }

      // Add bot response with furniture suggestions
      setMessages((prevMessages) => [
        ...prevMessages,
        {
          text: responseText,
          sender: "bot",
          furniture: furniture,
        },
      ])

      setIsLoading(false)
    }, 1500) // Simulate processing time
  }

  const sendMessage = async () => {
    if (!input.trim() && !image) return

    const newMessage: ChatMessage = {
      text: input || "📷 [Image Attached]",
      sender: "user",
      metadata: {
        timestamp: new Date().toISOString(),
      }
    }

    if (image) {
      newMessage.image = image
    }

    const newMessages = [...messages, newMessage]
    setMessages(newMessages)
    const userInput = input
    setInput("")
    setIsLoading(true)
    setLoadingStatus("Processing your request...")
    setLoadingProgress(10)

    try {
      let botResponse: ChatMessage

      if (image) {
        // Use AI-powered room analysis with real backend
        setLoadingStatus("Analyzing room image...")
        setLoadingProgress(30)
        
        const roomAnalysisResponse = await ProductService.analyzeRoomWithImage(
          image,
          userInput || 'Please analyze this room and suggest furniture',
          undefined, // userId - can be added later for personalization
          'moderate' // budget range
        )

        if (roomAnalysisResponse.success) {
          // Convert database products to furniture suggestions
          const furnitureSuggestions = roomAnalysisResponse.products.map(
            (product) => ProductService.convertToFurnitureSuggestion(product)
          )

          botResponse = {
            text: roomAnalysisResponse.suggestions,
            sender: "bot",
            furniture: furnitureSuggestions.length > 0 ? furnitureSuggestions : undefined,
            databaseProducts: roomAnalysisResponse.products,
            roomAnalysis: roomAnalysisResponse.analysis,
            metadata: {
              aiProcessed: true,
              imageAnalyzed: true,
              timestamp: new Date().toISOString(),
            }
          }
        } else {
          // Fallback to simulated analysis if AI fails
          const roomType = detectRoomType(image)
          const furniture = getFurnitureSuggestions(roomType)
          
          botResponse = {
            text: roomAnalysisResponse.suggestions || 
              `I've analyzed your ${roomType} and prepared some furniture recommendations. ${roomAnalysisResponse.error ? 'Note: Using offline analysis due to connection issues.' : ''}`,
            sender: "bot",
            furniture: furniture,
            metadata: {
              aiProcessed: false,
              imageAnalyzed: true,
              timestamp: new Date().toISOString(),
            }
          }
        }

        setImage(null) // Clear the image after sending
        setMessages([...newMessages, botResponse])
      } else {
        // First try the regular non-streaming endpoint for debugging
        console.log('🔄 Trying regular furniture chat endpoint...')
        setLoadingStatus("Connecting to AI assistant...")
        setLoadingProgress(50)
        
        try {
          const chatResponse = await ProductService.sendFurnitureChat(userInput)
          
          console.log('✅ Regular endpoint response:', chatResponse)
          
          if (chatResponse.success) {
            // Extract furniture recommendations from AI response
            const furnitureSuggestions = ProductService.extractProductRecommendations(chatResponse)
            
            const botResponse: ChatMessage = {
              text: chatResponse.response,
              sender: "bot",
              furniture: furnitureSuggestions.length > 0 ? furnitureSuggestions : undefined,
              databaseProducts: chatResponse.products,
              followUpSuggestions: chatResponse.followUpSuggestions,
              queryType: chatResponse.queryType,
              metadata: {
                aiProcessed: true,
                imageAnalyzed: false,
                timestamp: new Date().toISOString(),
              }
            }
            
            setMessages([...newMessages, botResponse])
            setLoadingProgress(100)
          } else {
            // If regular endpoint fails, show the error
            const errorMessage: ChatMessage = {
              text: chatResponse.response || "⚠️ I'm having trouble processing your request right now. Please try again!",
              sender: "bot",
              metadata: {
                aiProcessed: false,
                imageAnalyzed: false,
                timestamp: new Date().toISOString(),
              }
            }
            
            setMessages([...newMessages, errorMessage])
          }
        } catch (regularError) {
          console.error('❌ Regular endpoint failed, trying streaming...', regularError)
          
          // If regular endpoint fails, try streaming as fallback
          setIsStreaming(true)
          setStreamingText("")
          setLoadingStatus("Trying streaming connection...")
          
          // Add a placeholder message for streaming content
          const streamingMessage: ChatMessage = {
            text: "",
            sender: "bot",
            metadata: {
              aiProcessed: true,
              imageAnalyzed: false,
              timestamp: new Date().toISOString(),
            }
          }
          
          let finalMessages = [...newMessages, streamingMessage]
          setMessages(finalMessages)
          
          // Start streaming
          await ProductService.sendFurnitureChatStream(
            userInput,
            undefined, // userId
            {}, // context
            // Progress callback
            (data) => {
              if (data.type === 'status') {
                setLoadingStatus(data.message)
                setLoadingProgress(data.progress)
              } else if (data.type === 'content') {
                setStreamingText(prev => {
                  const newText = prev + data.content
                  // Update the last message with streaming content
                  const updatedMessages = [...finalMessages]
                  updatedMessages[updatedMessages.length - 1] = {
                    ...streamingMessage,
                    text: newText
                  }
                  setMessages(updatedMessages)
                  return newText
                })
              }
            },
            // Complete callback
            (response: ChatResponse) => {
              setIsStreaming(false)
              setIsLoading(false)
              setLoadingProgress(100)
              
              // Extract furniture recommendations from AI response
              const furnitureSuggestions = ProductService.extractProductRecommendations(response)
              
              const finalBotResponse: ChatMessage = {
                text: response.response,
                sender: "bot",
                furniture: furnitureSuggestions.length > 0 ? furnitureSuggestions : undefined,
                databaseProducts: response.products,
                followUpSuggestions: response.followUpSuggestions,
                queryType: response.queryType,
                metadata: {
                  aiProcessed: true,
                  imageAnalyzed: false,
                  timestamp: new Date().toISOString(),
                }
              }
              
              // Replace the streaming message with the final response
              const completedMessages = [...newMessages, finalBotResponse]
              setMessages(completedMessages)
              setStreamingText("")
            },
            // Error callback
            (error) => {
              setIsStreaming(false)
              setIsLoading(false)
              
              const errorMessage: ChatMessage = {
                text: error.response || "⚠️ I'm having trouble processing your request right now. Please try again!",
                sender: "bot",
                metadata: {
                  aiProcessed: false,
                  imageAnalyzed: false,
                  timestamp: new Date().toISOString(),
                }
              }
              
              setMessages([...newMessages, errorMessage])
              setStreamingText("")
            }
          )
        }
      }

    } catch (error) {
      console.error("Send message error:", error)
      
      // Add error response
      setMessages([
        ...newMessages,
        {
          text: "⚠️ I'm having trouble processing your request right now. Please check your connection and try again. I'm here to help with furniture recommendations, interior design advice, and room analysis!",
          sender: "bot",
          metadata: {
            aiProcessed: false,
            timestamp: new Date().toISOString(),
          }
        },
      ])
    } finally {
      if (!isStreaming) {
        setIsLoading(false)
        setLoadingStatus("")
        setLoadingProgress(0)
      }
    }
  }

  // Update the KeyboardAvoidingView with orientation-aware settings
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={
          Platform.OS === "ios" ? (orientation === "portrait" ? 10 : 0) : orientation === "portrait" ? 0 : 30
        }
      >
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
          <StatusBar barStyle={colors.text === "#F5F6FA" ? "light-content" : "dark-content"} />

          {/* Header - Compact and animated */}
          <Animated.View
            style={[
              styles.header,
              {
                backgroundColor: colors.primary, // Use static color instead of headerBackgroundColor
                paddingTop: Math.max(insets.top, 5),
                height: 45 + insets.top,
                transform: [
                  {
                    translateY: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-20, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            {/* Back button with rotation animation */}
            <Animated.View
              style={{
                transform: [
                  { scale: backButtonAnim },
                  {
                    rotate: backButtonAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["-45deg", "0deg"],
                    }),
                  },
                ],
                opacity: backButtonAnim,
              }}
            >
              <TouchableOpacity
                style={styles.backButton}
                onPress={handleBackNavigation}
                hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
              >
                <Ionicons name="arrow-back" size={22} color="white" />
              </TouchableOpacity>
            </Animated.View>

            {/* Title with letter-by-letter animation */}
            <TouchableOpacity onPress={() => setTitlePopupVisible(true)} activeOpacity={0.7}>
              <View style={styles.titleContainer}>
                {["D", ".", "E", ".", "K", ".", "O", ".", "R"].map((letter, index) => (
                  <Animated.Text
                    key={index}
                    style={[
                      styles.headerTitleLetter,
                      {
                        opacity: letterAnims[Math.min(index, letterAnims.length - 1)],
                        transform: [
                          {
                            translateY: letterAnims[Math.min(index, letterAnims.length - 1)].interpolate({
                              inputRange: [0, 1],
                              outputRange: [letter === "." ? -10 : 20, 0],
                            }),
                          },
                          {
                            scale: letterAnims[Math.min(index, letterAnims.length - 1)].interpolate({
                              inputRange: [0, 0.5, 1],
                              outputRange: [0, 1.2, 1],
                            }),
                          },
                        ],
                      },
                    ]}
                  >
                    {letter}
                  </Animated.Text>
                ))}
              </View>
            </TouchableOpacity>

            {/* Search button with pulse animation */}
            <Animated.View
              style={[
                styles.headerRight,
                {
                  opacity: searchButtonAnim,
                  transform: [
                    {
                      translateX: searchButtonAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0],
                      }),
                    },
                    {
                      scale: searchButtonAnim.interpolate({
                        inputRange: [0, 0.8, 1],
                        outputRange: [0, 1.2, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <TouchableOpacity style={styles.headerIconButton} onPress={() => showDevelopmentPopup("Search Feature")}>
                <Ionicons name="search-outline" size={20} color="white" />
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>

          {/* Main Content Container */}
          <View style={{ flex: 1 }}>
            {/* Chat Messages */}
            <GestureScrollView
              ref={scrollViewRef}
              style={styles.messagesContainer}
              contentContainerStyle={[
                styles.messagesContent,
                {
                  paddingBottom: keyboardVisible ? keyboardHeight + (orientation === "portrait" ? 80 : 100) : 80,
                },
              ]}
              showsVerticalScrollIndicator={false}
              bounces={true}
              overScrollMode="always"
            >
              {messages.map((msg, index) => (
                <View key={index} style={styles.messageWrapper}>
                  <Message text={msg.text} sender={msg.sender} />

                  {msg.image && (
                    <TouchableOpacity style={styles.imageContainer} onPress={() => viewImage(msg.image as string)}>
                      <Image
                        source={{ uri: msg.image }}
                        style={[styles.messageImage, msg.sender === "user" ? styles.userImage : styles.botImage]}
                      />
                    </TouchableOpacity>
                  )}

                  {msg.furniture && (
                    <TouchableOpacity
                      style={[styles.furnitureButton, { backgroundColor: colors.secondary }]}
                      onPress={() => viewFurnitureSuggestions(msg.furniture as FurnitureSuggestion[])}
                    >
                      <Ionicons name="pricetag" size={16} color="white" style={styles.buttonIcon} />
                      <Text style={styles.furnitureButtonText}>View Furniture Suggestions</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              {(isLoading || isStreaming) && (
                <View style={[styles.loadingContainer, { backgroundColor: colors.card }]}>
                  <ActivityIndicator size="small" color={colors.primary} />
                  <View style={styles.loadingTextContainer}>
                    <Text style={[styles.loadingText, { color: colors.text }]}>
                      {loadingStatus || (isStreaming ? "AI is responding..." : "AI is analyzing...")}
                    </Text>
                    {loadingProgress > 0 && (
                      <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                        <View 
                          style={[
                            styles.progressFill, 
                            { 
                              backgroundColor: colors.primary, 
                              width: `${loadingProgress}%` 
                            }
                          ]} 
                        />
                      </View>
                    )}
                  </View>
                </View>
              )}

              {/* Image Preview - Now inside the scroll view */}
              {image && (
                <View style={[styles.imagePreview, { backgroundColor: colors.surface, alignSelf: "center" }]}>
                  <Image source={{ uri: image }} style={styles.previewImage} />
                  <TouchableOpacity
                    style={[styles.removeImageButton, { backgroundColor: colors.error }]}
                    onPress={removeImage}
                  >
                    <Ionicons name="close" size={16} color="white" />
                  </TouchableOpacity>
                </View>
              )}
            </GestureScrollView>

            {/* Input Area - Perfectly aligned with keyboard */}
            <Animated.View
              style={[
                styles.inputContainer,
                {
                  borderTopColor: colors.border,
                  paddingBottom: Platform.OS === "ios" ? insets.bottom + (orientation === "landscape" ? 5 : 0) : 8,
                  backgroundColor: colors.background,
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  zIndex: 10, // Ensure input stays above content
                  transform: [
                    {
                      translateY: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [50, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.inputRow}>
                <View style={styles.mediaButtons}>
                  <TouchableOpacity
                    style={[styles.mediaButton, { backgroundColor: colors.primary + "20" }]}
                    onPress={pickImage}
                  >
                    <Ionicons name="image" size={22} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.mediaButton, { backgroundColor: colors.primary + "20" }]}
                    onPress={takePhoto}
                  >
                    <Ionicons name="camera" size={22} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.mediaButton, { backgroundColor: colors.secondary + "20" }]}
                    onPress={() => setFurnitureConsultationVisible(true)}
                  >
                    <Ionicons name="cube" size={22} color={colors.secondary} />
                  </TouchableOpacity>
                </View>

                <View
                  style={[
                    styles.inputWrapper,
                    {
                      backgroundColor: colors.inputBackground,
                      borderColor: colors.border,
                      borderWidth: 1.5,
                      shadowColor: colors.primary,
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.1,
                      shadowRadius: 3,
                      elevation: 2,
                    },
                  ]}
                >
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="Type a message..."
                    placeholderTextColor={colors.textSecondary}
                    value={input}
                    onChangeText={setInput}
                    multiline
                    maxLength={500}
                  />
                </View>

                <TouchableOpacity
                  style={[
                    styles.sendButton,
                    { backgroundColor: colors.primary },
                    !input.trim() && !image ? { opacity: 0.5 } : {},
                    {
                      shadowColor: colors.primary,
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.3,
                      shadowRadius: 3,
                      elevation: 3,
                    },
                  ]}
                  onPress={sendMessage}
                  disabled={!input.trim() && !image}
                >
                  <Animated.View
                    style={{
                      transform: [
                        {
                          rotate: input.trim() || image ? "0deg" : "45deg",
                        },
                      ],
                    }}
                  >
                    <Ionicons name="send" size={20} color="white" />
                  </Animated.View>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>

          {/* Full Image View Modal */}
          <Modal
            visible={imageViewVisible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setImageViewVisible(false)}
          >
            <View style={styles.modalContainer}>
              <TouchableOpacity
                style={styles.closeModalButton}
                onPress={() => setImageViewVisible(false)}
                hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
              >
                <Ionicons name="close-circle" size={36} color="white" />
              </TouchableOpacity>
              {selectedImage && <Image source={{ uri: selectedImage }} style={styles.fullImage} resizeMode="contain" />}
            </View>
          </Modal>

          {/* Furniture Suggestions Modal */}
          <Modal
            visible={furnitureModalVisible}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setFurnitureModalVisible(false)}
          >
            <View style={styles.furnitureModalContainer}>
              <View
                style={[
                  styles.furnitureModalHeader,
                  {
                    backgroundColor: colors.primary,
                    paddingTop: Math.max(insets.top, 20), // Adjust for safe area
                  },
                ]}
              >
                <Text style={styles.furnitureModalTitle}>Recommended Furniture</Text>
                <TouchableOpacity
                  onPress={() => setFurnitureModalVisible(false)}
                  style={styles.closeFurnitureButton}
                  hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                >
                  <Ionicons name="close" size={24} color="white" />
                </TouchableOpacity>
              </View>

              <GestureScrollView style={[styles.furnitureList, { backgroundColor: colors.background }]}>
                {selectedFurniture.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.furnitureItem,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                    onPress={() => viewFurnitureDetail(item)}
                    activeOpacity={0.7}
                  >
                    <Image source={{ uri: item.image }} style={styles.furnitureImage} resizeMode="cover" />
                    <View style={styles.furnitureDetails}>
                      <Text style={[styles.furnitureName, { color: colors.text }]}>{item.name}</Text>
                      <Text style={[styles.furnitureDescription, { color: colors.textSecondary }]}>
                        {item.description}
                      </Text>
                      <Text style={[styles.furniturePrice, { color: colors.price || colors.accent || "#3DD598" }]}>{item.price}</Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.addToCartButton, { backgroundColor: colors.accent }]}
                      onPress={(e) => {
                        e.stopPropagation()
                        Alert.alert("Added to Favorites", `${item.name} has been added to your favorites.`)
                      }}
                    >
                      <Ionicons name="heart" size={18} color="white" />
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </GestureScrollView>
            </View>
          </Modal>

          {/* Furniture Detail Modal */}
          {selectedFurnitureItem && (
            <Modal
              visible={!!selectedFurnitureItem}
              animationType="slide"
              onRequestClose={() => setSelectedFurnitureItem(null)}
            >
              <FurnitureDetailView item={selectedFurnitureItem} onClose={() => setSelectedFurnitureItem(null)} />
            </Modal>
          )}

          {/* Furniture Consultation Modal */}
          <Modal
            visible={furnitureConsultationVisible}
            animationType="slide"
            onRequestClose={() => setFurnitureConsultationVisible(false)}
          >
            <FurnitureConsultation onClose={() => setFurnitureConsultationVisible(false)} />
          </Modal>

          {/* Title Popup */}
          <TitlePopup visible={titlePopupVisible} onClose={() => setTitlePopupVisible(false)} />

          {/* Development Popup */}
          <DevelopmentPopup
            visible={developmentPopupVisible}
            onClose={() => setDevelopmentPopupVisible(false)}
            featureName={developmentFeature}
          />
        </SafeAreaView>
      </KeyboardAvoidingView>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 5,
    paddingHorizontal: 15,
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },
  backButton: {
    padding: 6,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitleLetter: {
    fontSize: 15,
    fontWeight: "bold",
    color: "white",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerIconButton: {
    padding: 6,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 15,
    paddingBottom: 20,
    flexGrow: 1,
  },
  messageWrapper: {
    marginBottom: 15,
  },
  imageContainer: {
    marginTop: 5,
    alignSelf: "flex-start",
    borderRadius: 12,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  messageImage: {
    width: width * 0.6,
    height: width * 0.45,
    borderRadius: 12,
  },
  userImage: {
    alignSelf: "flex-end",
  },
  botImage: {
    alignSelf: "flex-start",
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    padding: 12,
    borderRadius: 18,
    marginVertical: 5,
  },
  loadingTextContainer: {
    flex: 1,
    marginLeft: 10,
  },
  loadingText: {
    fontSize: 14,
    marginBottom: 4,
  },
  progressBar: {
    height: 3,
    borderRadius: 1.5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 1.5,
  },
  imagePreview: {
    marginVertical: 10,
    marginHorizontal: 20,
    borderRadius: 12,
    overflow: "hidden",
    alignSelf: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    width: width * 0.7,
  },
  previewImage: {
    width: width * 0.7,
    height: width * 0.5,
  },
  removeImageButton: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  inputContainer: {
    borderTopWidth: 1,
    padding: 8,
    paddingBottom: Platform.OS === "ios" ? 0 : 8,
    backgroundColor: "transparent",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingBottom: Platform.OS === "ios" ? 5 : 0,
  },
  mediaButtons: {
    flexDirection: "row",
    marginRight: 8,
  },
  mediaButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 6,
  },
  inputWrapper: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: Platform.OS === "ios" ? 8 : 4,
    maxHeight: 100,
  },
  input: {
    fontSize: 16,
    maxHeight: 80,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  closeModalButton: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 10,
  },
  fullImage: {
    width: width,
    height: width,
  },
  furnitureButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginTop: 10,
  },
  buttonIcon: {
    marginRight: 6,
  },
  furnitureButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },
  furnitureModalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    marginTop: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: "hidden",
  },
  furnitureModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
  },
  furnitureModalTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  closeFurnitureButton: {
    padding: 5,
  },
  furnitureList: {
    flex: 1,
    padding: 15,
  },
  furnitureItem: {
    flexDirection: "row",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  furnitureImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
  },
  furnitureDetails: {
    flex: 1,
    marginLeft: 15,
  },
  furnitureName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
  },
  furnitureDescription: {
    fontSize: 14,
    marginBottom: 5,
  },
  furniturePrice: {
    fontSize: 16,
    fontWeight: "bold",
  },
  addToCartButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
  },
})

export default ChatScreen
