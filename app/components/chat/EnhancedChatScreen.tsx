"use client"

import React, { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Animated,
  Image,
  Alert,
  Pressable,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../../../context/themeContext"
import { useAuth } from "../../../context/authContext"
import { useRouter } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import * as ImagePicker from "expo-image-picker"
import { sendChatMessage, sendChatMessageWithImage, testBackendConnection, formatErrorMessage } from "../../../utils/DekorApi"

const { width, height } = Dimensions.get("window")

interface Message {
  id: string
  text: string
  isUser: boolean
  timestamp: Date
  image?: string
  productId?: string
  productTitle?: string
  productImage?: string
  products?: Array<{
    _id: string
    title: string
    price: number
    imageUrl: string
  }>
  followUps?: FollowUpOption[]
}

type FollowUpOption = {
  id: string
  label: string
  prompt: string
  tags?: string[]
}

const FOLLOW_UP_LIBRARY: FollowUpOption[] = [
  {
    id: "lighting-layer",
    label: "Explore complementary lighting, art, or textiles next.",
    prompt: "Provide layered recommendations for complementary lighting, art, or textiles that work with the current concept.",
    tags: ["any", "living-room", "bedroom", "dining-kitchen"],
  },
  {
    id: "material-focus",
    label: "Call out materials or color stories to emphasize—or avoid.",
    prompt: "What material palette and color stories should we emphasize or avoid for this concept? Reference the current recommendations.",
    tags: ["any"],
  },
  {
    id: "layout-flow",
    label: "Refine the layout for better flow.",
    prompt: "Suggest layout or spacing adjustments to improve flow while keeping the recommended pieces in play.",
    tags: ["any"],
  },
  {
    id: "accent-decor",
    label: "Suggest finishing accents and decor.",
    prompt: "Recommend finishing accents, decor, or styling touches that would tie this concept together.",
    tags: ["any"],
  },
  {
    id: "budget-tier",
    label: "Keep sourcing within this price tier or stretch premium?",
    prompt: "Advise whether to remain within the current price tier or explore premium substitutions, citing rationale.",
    tags: ["any"],
  },
  {
    id: "texture-depth",
    label: "Layer textures for more depth.",
    prompt: "Outline how to layer textures and fabrics to add depth without overwhelming the existing palette.",
    tags: ["any", "bedroom", "living-room"],
  },
  {
    id: "storage-smart",
    label: "Add smart storage solutions.",
    prompt: "Identify smart storage additions that complement the current selections and maintain style cohesion.",
    tags: ["any", "bedroom", "entryway-storage", "office"],
  },
  {
    id: "outdoor-feel",
    label: "Blend indoor-outdoor vibes.",
    prompt: "Share ideas for blending indoor-outdoor elements that enhance this concept, even if the space is interior.",
    tags: ["outdoor", "living-room", "any"],
  },
  {
    id: "sustainable-picks",
    label: "Explore sustainable or eco choices.",
    prompt: "Suggest sustainable or eco-conscious substitutions that align with the present recommendations.",
    tags: ["any"],
  },
  {
    id: "lighting-mood",
    label: "Dial in the mood with lighting.",
    prompt: "Describe a layered lighting plan (ambient, task, accent) that supports the current design direction.",
    tags: ["any"],
  },
]

const followUpLookupByText = FOLLOW_UP_LIBRARY.reduce<Record<string, FollowUpOption>>((acc, option) => {
  acc[option.label.toLowerCase()] = option
  acc[option.prompt.toLowerCase()] = option
  return acc
}, {})

const normalizeFocusArea = (focusArea?: string | null) => {
  if (!focusArea) return undefined
  return focusArea
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\s+/g, "-")
}

const shuffleArray = <T,>(array: T[]) => {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const formatAiCopy = (raw: string) => {
  if (!raw) return ""
  let text = raw.replace(/\r\n/g, "\n")

  // Remove markdown headings
  text = text.replace(/^\s{0,3}#{1,6}\s*/gm, "")

  // Remove bold/italic markers
  text = text.replace(/\*\*(.*?)\*\*/g, "$1")
  text = text.replace(/\*(.*?)\*/g, "$1")
  text = text.replace(/__(.*?)__/g, "$1")
  text = text.replace(/_(.*?)_/g, "$1")

  // Convert bullet points to tidy dots
  text = text.replace(/^\s*[-+•]\s+/gm, "• ")

  // Format numbered lists
  text = text.replace(/^\s*(\d+)\.\s+/gm, "$1) ")

  // Collapse excessive blank lines
  text = text.replace(/\n{3,}/g, "\n\n")

  // Trim trailing spaces on each line
  text = text
    .split("\n")
    .map(line => line.trimEnd())
    .join("\n")

  return text.trim()
}

const EnhancedChatScreen: React.FC = () => {
  const { theme, colors } = useTheme()
  const { user } = useAuth()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I'm DEKOR, your DecorMate interior designer. Tell me about the mood or function you're aiming for and I'll shape a tailored concept with layered furniture suggestions.",
      isUser: false,
      timestamp: new Date(),
    },
  ])
  const [inputText, setInputText] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [backendConnected, setBackendConnected] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [allProducts, setAllProducts] = useState<any[]>([])
  const scrollViewRef = useRef<ScrollView>(null)
  const fadeAnim = useRef(new Animated.Value(0)).current
  const inputHeight = useRef(new Animated.Value(44)).current
  const typingDotValues = useRef([0, 1, 2].map(() => new Animated.Value(0.3))).current
  const lastFollowUpsRef = useRef<string[]>([])
  const lastFocusAreaRef = useRef<string | null>(null)
  
  // Test backend connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const isConnected = await testBackendConnection()
        setBackendConnected(isConnected)
        if (!isConnected) {
          setConnectionError("⚠️ Backend not reachable. Please ensure the server is running.")
          console.warn("⚠️ Backend not reachable.")
        } else {
          setConnectionError(null)
          console.log("✅ Backend connected successfully")
        }
      } catch (error) {
        console.error("Connection check error:", error)
        setBackendConnected(false)
        setConnectionError("⚠️ Failed to connect to backend")
      }
    }
    checkConnection()
  }, [])

  // Load products for product cards from the same source as products page
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await fetch('http://10.0.0.28:3000/api/products')
        const data = await response.json()
        // The Node.js backend returns products directly, not wrapped in a 'products' key
        setAllProducts(Array.isArray(data) ? data : [])
        console.log(`Loaded ${Array.isArray(data) ? data.length : 0} products for chat`)
      } catch (error) {
        console.error('Failed to load products:', error)
      }
    }
    loadProducts()
  }, [])

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start()
  }, [])

  useEffect(() => {
    const animations = typingDotValues.map((dot, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 150),
          Animated.timing(dot, {
            toValue: 1,
            duration: 320,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0.3,
            duration: 320,
            useNativeDriver: true,
          }),
        ])
      )
    )

    animations.forEach(animation => animation.start())

    return () => {
      animations.forEach(animation => animation.stop && animation.stop())
    }
  }, [typingDotValues])

  useEffect(() => {
    // Scroll to bottom when messages change
    if (scrollViewRef.current && messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true })
      }, 150)
    }
  }, [messages])

  // Also scroll when typing indicator appears/disappears
  useEffect(() => {
    if (scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true })
      }, 200)
    }
  }, [isTyping])

  const handleBackNavigation = () => {
    if (router.canGoBack()) {
      router.back()
    } else {
      router.push('/')
    }
  }

  const sendMessageToAssistant = async (
    rawMessage: string,
    {
      allowRetryInput = false,
      followUpId,
      displayText,
    }: { allowRetryInput?: boolean; followUpId?: string; displayText?: string } = {}
  ) => {
    const messageToSend = rawMessage.trim()
    const displayMessage = (displayText ?? rawMessage).trim()
    if (!messageToSend || isSending) return

    const resolvedFollowUp =
      (followUpId && FOLLOW_UP_LIBRARY.find(option => option.id === followUpId)) ||
      findFollowUpByText(displayMessage) ||
      findFollowUpByText(messageToSend)
    const resolvedFollowUpId = resolvedFollowUp?.id
    const isFollowUp = Boolean(resolvedFollowUpId)

    const newMessage: Message = {
      id: Date.now().toString(),
      text: displayMessage,
      isUser: true,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, newMessage])
    setIsTyping(true)
    setIsSending(true)

    try {
      const { category: matchedCategoryGuess } = getCategoryAndProductType(messageToSend)
      const focusAreaForContext = matchedCategoryGuess || lastFocusAreaRef.current
      const contextPayload: Record<string, any> = {
        intent: isFollowUp ? "follow_up" : "primary_request",
        followUpId: resolvedFollowUpId,
        focusAreaHint: focusAreaForContext,
        previousFocusArea: lastFocusAreaRef.current,
      }

      if (isFollowUp || !matchedCategoryGuess) {
        contextPayload.preferredModel = "chatgpt4.q"
      }

      Object.keys(contextPayload).forEach(key => {
        if (contextPayload[key] === undefined || contextPayload[key] === null) {
          delete contextPayload[key]
        }
      })

      const response = await sendChatMessage(
        messageToSend,
        user?.uid || user?.email || 'anonymous',
        'moderate',
        contextPayload
      )

      const rawAiResponse =
        response.follow_up_answer ||
        response.response ||
        response.designer_message ||
        "I'm here to help with your furniture needs!"
      const aiResponse = formatAiCopy(rawAiResponse)

      const shouldIncludeProducts = !isFollowUp
      const { category: matchedCategory } = getCategoryAndProductType(messageToSend)
      const matchedProducts = shouldIncludeProducts && matchedCategory
        ? getProductsByCategory(messageToSend, 4)
        : []
      const focusAreaForFollowUps = matchedCategory || focusAreaForContext
      
      if (matchedProducts.length > 0) {
        lastFocusAreaRef.current = matchedCategory || null
        const { narrative } = composeDesignerResponse({
          focusArea: matchedCategory,
          products: matchedProducts,
          contextHint: matchedCategory || undefined,
        })
        const followUps = selectFollowUps(focusAreaForFollowUps || undefined)
        const aiMessage: Message = {
          id: Date.now().toString() + "-ai",
          text: narrative,
          isUser: false,
          timestamp: new Date(),
          products: matchedProducts.map(product => ({
            _id: product._id,
            title: product.title,
            price: product.price,
            imageUrl: product.imageUrl
          })),
          followUps,
        }
        setMessages(prev => [...prev, aiMessage])
      } else {
        if (matchedCategory) {
          lastFocusAreaRef.current = matchedCategory
        } else if (focusAreaForContext) {
          lastFocusAreaRef.current = focusAreaForContext || null
        }

        const rawLimited = rawAiResponse.length > 1200
          ? rawAiResponse.split(".").slice(0, 6).join(".") + "."
          : rawAiResponse
        const formattedResponse = formatAiCopy(rawLimited)
        const followUps = selectFollowUps(focusAreaForFollowUps || undefined, resolvedFollowUpId ? [resolvedFollowUpId] : [])

        const aiMessage: Message = {
          id: Date.now().toString() + "-ai",
          text: formattedResponse,
          isUser: false,
          timestamp: new Date(),
          followUps,
        }
        setMessages(prev => [...prev, aiMessage])
      }
      
      if (connectionError) {
        setConnectionError(null)
        setBackendConnected(true)
      }
    } catch (error: any) {
      console.error("Chat API Error:", error)
      
      const userFriendlyError = formatErrorMessage(error)
      
      Alert.alert(
        'Message Failed',
        userFriendlyError,
        [
          {
            text: 'Retry',
            onPress: () => {
              if (allowRetryInput) {
                setInputText(messageToSend)
              }
            }
          },
          {
            text: 'OK',
            style: 'cancel'
          }
        ]
      )
      
      const errorMessage: Message = {
        id: Date.now().toString() + "-error",
        text: `⚠️ ${userFriendlyError}`,
        isUser: false,
        timestamp: new Date(),
      }
      
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
      setIsSending(false)
    }
  }

  const handleSendMessage = async () => {
    const trimmed = inputText.trim()
    if (!trimmed || isSending) return
    setInputText("")
    await sendMessageToAssistant(trimmed, { allowRetryInput: true })
  }

  const handleFollowUpPress = async (followUp: FollowUpOption) => {
    await sendMessageToAssistant(followUp.prompt, {
      allowRetryInput: false,
      followUpId: followUp.id,
      displayText: followUp.label,
    })
  }

  const handleCameraPress = async () => {
    if (isSending) {
      Alert.alert('Please wait', 'Another message is being sent.')
      return
    }

    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Camera permission is required to take photos.')
        return
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri
        const newMessage: Message = {
          id: Date.now().toString(),
          text: "📷 Image selected. What should I analyze?",
          isUser: true,
          timestamp: new Date(),
          image: imageUri,
        }
        setMessages(prev => [...prev, newMessage])

        Alert.alert(
          'Analyze Image',
          'Choose what this image represents so I can be precise.',
          [
            {
              text: 'Room',
              onPress: () => handleImageAnalysis(imageUri, 'room'),
            },
            {
              text: 'Product',
              onPress: () => handleImageAnalysis(imageUri, 'product'),
            },
            { text: 'Cancel', style: 'cancel' },
          ],
          { cancelable: true }
        )
      }
    } catch (error) {
      console.error('Camera error:', error)
      Alert.alert('Error', 'Failed to take photo. Please try again.')
    }
  }

  const handleGalleryPress = async () => {
    if (isSending) {
      Alert.alert('Please wait', 'Another message is being sent.')
      return
    }

    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Gallery permission is required to select photos.')
        return
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri
        const newMessage: Message = {
          id: Date.now().toString(),
          text: "🖼️ Image selected. What should I analyze?",
          isUser: true,
          timestamp: new Date(),
          image: imageUri,
        }
        setMessages(prev => [...prev, newMessage])

        Alert.alert(
          'Analyze Image',
          'Choose what this image represents so I can be precise.',
          [
            {
              text: 'Room',
              onPress: () => handleImageAnalysis(imageUri, 'room'),
            },
            {
              text: 'Product',
              onPress: () => handleImageAnalysis(imageUri, 'product'),
            },
            { text: 'Cancel', style: 'cancel' },
          ],
          { cancelable: true }
        )
      }
    } catch (error) {
      console.error('Gallery error:', error)
      Alert.alert('Error', 'Failed to select image. Please try again.')
    }
  }

  const selectFollowUps = (focusArea?: string | null, excludeIds: string[] = []) => {
    const normalizedFocus = normalizeFocusArea(focusArea || lastFocusAreaRef.current || undefined)
    let candidates = FOLLOW_UP_LIBRARY.filter(option => {
      if (!option.tags || option.tags.length === 0) return true
      if (option.tags.includes("any")) return true
      return normalizedFocus ? option.tags.includes(normalizedFocus) : false
    })

    if (candidates.length < 3) {
      candidates = FOLLOW_UP_LIBRARY
    }

    const recentIds = new Set([...lastFollowUpsRef.current, ...excludeIds])
    let pool = candidates.filter(option => !recentIds.has(option.id))
    if (pool.length < 3) {
      pool = candidates.filter(option => !excludeIds.includes(option.id))
    }

    let selection = shuffleArray(pool).slice(0, 3)
    if (selection.length < 3) {
      const extras = FOLLOW_UP_LIBRARY.filter(option =>
        !selection.some(selected => selected.id === option.id) && !excludeIds.includes(option.id)
      )
      selection = [...selection, ...shuffleArray(extras).slice(0, 3 - selection.length)]
    }

    selection = selection.slice(0, 3)
    lastFollowUpsRef.current = selection.map(option => option.id)
    return selection
  }

  const findFollowUpByText = (text: string) => {
    if (!text) return undefined
    return followUpLookupByText[text.trim().toLowerCase()]
  }

  const composeDesignerResponse = ({
    focusArea,
    products,
    contextHint,
  }: {
    focusArea?: string | null
    products: Array<{ title: string; price: number }>
    contextHint?: string
  }) => {
    const focusCopy = focusArea ? focusArea.toLowerCase() : "space"

    const shorten = (value?: string, limit: number = 48) => {
      if (!value) return ""
      return value.length > limit ? `${value.slice(0, limit - 3).trim()}...` : value
    }

    const heroProduct = products[0]
    const accentProduct = products[1]
    const thirdProduct = products[2]

    const heroLine = heroProduct
      ? `I'm anchoring the look with the ${shorten(heroProduct.title)} to ground the composition.`
      : "I'm anchoring the look with a grounded hero piece to set the composition."

    const accentLine = accentProduct
      ? `Layering in the ${shorten(accentProduct.title)} introduces balance and keeps the silhouette refined.`
      : "Layering in complementary accents keeps the silhouette refined."

    const thirdLine = thirdProduct
      ? `To soften edges, the ${shorten(thirdProduct.title)} adds warmth while staying true to the palette.`
      : "A softening accent keeps everything warm while honoring the palette."

    const vibeLine = contextHint
      ? `I'm channeling a ${contextHint.toLowerCase()} vibe so the flow stays intentional.`
      : `We'll keep the flow intentional so the ${focusCopy} feels lived-in yet elevated.`

    const introLine = `Let's shape a ${focusCopy} concept that feels collected and intentional.`
    const paletteLine = `Here are the pieces I'm selecting to express the palette and proportions we discussed.`

    const paragraphOne = `${introLine} ${heroLine}`
    const paragraphTwo = `${accentLine} ${thirdLine}`
    const paragraphThree = `${vibeLine} ${paletteLine}`

    return {
      narrative: [paragraphOne, paragraphTwo, paragraphThree].join("\n\n"),
    }
  }

  // Process confirmed room selection and suggest products
  const processRoomSelection = (roomLabel: string, aiResponse: string) => {
    const roomProducts = getProductsByCategory(roomLabel, 4)
    const { narrative } = composeDesignerResponse({
      focusArea: roomLabel,
      products: roomProducts,
      contextHint: "tailored",
    })
    const followUps = selectFollowUps(roomLabel)
    lastFocusAreaRef.current = roomLabel
    const roomMessage: Message = {
      id: Date.now().toString() + '-ai',
      text: `🏠 ${roomLabel} inspiration\n${narrative}`,
      isUser: false,
      timestamp: new Date(),
      products: roomProducts.map(product => ({
        _id: product._id,
        title: product.title,
        price: product.price,
        imageUrl: product.imageUrl,
      })),
      followUps,
    }
    setMessages(prev => [...prev, roomMessage])
  }

  // Helper to analyze image with explicit user-selected mode
  const handleImageAnalysis = async (imageUri: string, mode: 'room' | 'product') => {
    setIsTyping(true)
    setIsSending(true)

    const prompt =
      mode === 'product'
        ? "Analyze this image. Focus ONLY on the main product; IGNORE walls/background. Identify the product type, DOMINANT product color, style, and material. Provide concise analysis."
        : "Analyze this image as a room space. Identify the room type (living room, bedroom, dining & kitchen, bathroom & laundry, office, outdoor, entryway & storage) and briefly describe the style."

    try {
      const response = await sendChatMessageWithImage(
        prompt,
        imageUri,
        user?.uid || user?.email || 'anonymous',
        'moderate'
      )

      const aiResponse = response.response || response.designer_message || "I've analyzed your image!"

      // Enhanced image analysis logic
      const analysisResult = await analyzeImageContent(aiResponse, imageUri)

      if (analysisResult.type === 'room' && analysisResult.roomType) {
        // If confidence is low, explicitly ask the user to confirm the room type
        if (!analysisResult.confidence || analysisResult.confidence < 2) {
          Alert.alert(
            'Confirm Room Type',
            'I’m not fully sure. Which room is this?',
            [
              { text: 'Living Room', onPress: () => processRoomSelection('Living Room', aiResponse) },
              { text: 'Bedroom', onPress: () => processRoomSelection('Bedroom', aiResponse) },
              { text: 'Dining & Kitchen', onPress: () => processRoomSelection('Dining & Kitchen', aiResponse) },
              { text: 'Bathroom & Laundry', onPress: () => processRoomSelection('Bathroom & Laundry', aiResponse) },
              { text: 'Office', onPress: () => processRoomSelection('Office', aiResponse) },
              { text: 'Outdoor', onPress: () => processRoomSelection('Outdoor', aiResponse) },
              { text: 'Entryway & Storage', onPress: () => processRoomSelection('Entryway & Storage', aiResponse) },
            ],
            { cancelable: true }
          )
          return
        }

        const roomProducts = getProductsByCategory(analysisResult.roomType, 4)
        const { narrative } = composeDesignerResponse({
          focusArea: analysisResult.roomType,
          products: roomProducts,
          contextHint: analysisResult.description,
        })
        const followUps = selectFollowUps(analysisResult.roomType)
        lastFocusAreaRef.current = analysisResult.roomType
        const roomMessage: Message = {
          id: Date.now().toString() + '-ai',
          text: `🏠 ${analysisResult.roomType} inspiration\n${narrative}`,
          isUser: false,
          timestamp: new Date(),
          products: roomProducts.map(product => ({
            _id: product._id,
            title: product.title,
            price: product.price,
            imageUrl: product.imageUrl,
          })),
          followUps,
        }
        setMessages(prev => [...prev, roomMessage])
      } else if (analysisResult.type === 'product' && analysisResult.productDetails) {
        const similarProducts = findSimilarProducts(analysisResult.productDetails, 4)
        const { narrative } = composeDesignerResponse({
          focusArea: analysisResult.productDetails.type,
          products: similarProducts,
          contextHint: analysisResult.productDetails.style,
        })
        const followUps = selectFollowUps(analysisResult.productDetails.type)
        lastFocusAreaRef.current = analysisResult.productDetails.type
        const productMessage: Message = {
          id: Date.now().toString() + '-ai',
          text: `🎨 ${analysisResult.productDetails.type} styling\n${narrative}`,
          isUser: false,
          timestamp: new Date(),
          products: similarProducts.map(product => ({
            _id: product._id,
            title: product.title,
            price: product.price,
            imageUrl: product.imageUrl,
          })),
          followUps,
        }
        setMessages(prev => [...prev, productMessage])
      } else {
        const contextQuery = aiResponse.toLowerCase()
        const { category: matchedCategory } = getCategoryAndProductType(contextQuery)
        const matchedProducts = matchedCategory ? getProductsByCategory(contextQuery, 4) : []
        if (matchedProducts.length > 0) {
          const { narrative } = composeDesignerResponse({
            focusArea: matchedCategory,
            products: matchedProducts,
            contextHint: matchedCategory || undefined,
          })
          lastFocusAreaRef.current = matchedCategory
          const followUps = selectFollowUps(matchedCategory)
          const aiMessage: Message = {
            id: Date.now().toString() + '-ai',
            text: narrative,
            isUser: false,
            timestamp: new Date(),
            products: matchedProducts.map(product => ({
              _id: product._id,
              title: product.title,
              price: product.price,
              imageUrl: product.imageUrl,
            })),
            followUps,
          }
          setMessages(prev => [...prev, aiMessage])
        } else {
          if (matchedCategory) {
            lastFocusAreaRef.current = matchedCategory
          }
          const limitedRaw = aiResponse.length > 1000
            ? aiResponse.split('.').slice(0, 5).join('.') + '.'
            : aiResponse
          const formatted = formatAiCopy(limitedRaw)
          const followUps = selectFollowUps(matchedCategory || undefined)
          const aiMessage: Message = {
            id: Date.now().toString() + '-ai',
            text: formatted,
            isUser: false,
            timestamp: new Date(),
            followUps,
          }
          setMessages(prev => [...prev, aiMessage])
        }
      }

      if (connectionError) {
        setConnectionError(null)
        setBackendConnected(true)
      }
    } catch (error: any) {
      console.error('Image analysis error:', error)
      const userFriendlyError = formatErrorMessage(error)
      Alert.alert('Image Upload Failed', userFriendlyError, [{ text: 'OK' }])
      const errorMessage: Message = {
        id: Date.now().toString() + '-error',
        text: `⚠️ ${userFriendlyError}`,
        isUser: false,
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
      setIsSending(false)
    }
  }

  // Helper function to get product image
  const getProductImage = (productId: string) => {
    const product = allProducts.find(p => p._id === productId)
    return product?.imageUrl || "https://via.placeholder.com/200x150?text=Product"
  }

  // Helper function to analyze image content and determine if it's a room or product
  const analyzeImageContent = async (aiResponse: string, imageUri: string) => {
    const lowerResponse = aiResponse.toLowerCase()
    
    // Room type detection keywords
    const roomKeywords = {
      'living room': ['living room', 'lounge', 'sitting room', 'family room', 'sofa', 'tv', 'entertainment'],
      'bedroom': ['bedroom', 'bed', 'sleeping', 'mattress', 'nightstand', 'dresser'],
      'dining room': ['dining room', 'dining table', 'kitchen', 'eating', 'meal'],
      'kitchen': ['kitchen', 'cooking', 'stove', 'sink', 'cabinet', 'counter'],
      'bathroom': ['bathroom', 'bath', 'shower', 'toilet', 'sink', 'vanity'],
      'office': ['office', 'desk', 'workspace', 'study', 'computer'],
      'outdoor': ['outdoor', 'garden', 'patio', 'deck', 'yard', 'exterior']
    }
    
    // Product type detection keywords
    const productKeywords = {
      'sofa': ['sofa', 'couch', 'sectional', 'loveseat'],
      'chair': ['chair', 'armchair', 'accent chair', 'lounge chair'],
      'bed': ['bed', 'bed frame', 'headboard', 'mattress'],
      'table': ['table', 'dining table', 'coffee table', 'side table'],
      'cabinet': ['cabinet', 'tv stand', 'entertainment center', 'storage'],
      'desk': ['desk', 'writing desk', 'computer desk'],
      'nightstand': ['nightstand', 'bedside table', 'side table'],
      'dresser': ['dresser', 'chest of drawers', 'wardrobe']
    }
    
    // Color detection keywords
    const colorKeywords = {
      'white': ['white', 'cream', 'ivory', 'off-white'],
      'black': ['black', 'charcoal', 'dark', 'ebony'],
      'brown': ['brown', 'wood', 'oak', 'walnut', 'mahogany', 'cherry'],
      'gray': ['gray', 'grey', 'silver', 'slate'],
      'blue': ['blue', 'navy', 'sky blue', 'royal blue'],
      'green': ['green', 'emerald', 'forest green', 'mint'],
      'red': ['red', 'burgundy', 'maroon', 'crimson'],
      'beige': ['beige', 'tan', 'sand', 'neutral'],
      'yellow': ['yellow', 'gold', 'amber', 'mustard'],
      'purple': ['purple', 'violet', 'lavender', 'plum']
    }
    
    // Style detection keywords
    const styleKeywords = {
      'modern': ['modern', 'contemporary', 'sleek', 'minimalist'],
      'traditional': ['traditional', 'classic', 'vintage', 'antique'],
      'scandinavian': ['scandinavian', 'nordic', 'scandi', 'clean'],
      'industrial': ['industrial', 'rustic', 'metal', 'exposed'],
      'mid-century': ['mid-century', 'retro', 'vintage', '1950s'],
      'farmhouse': ['farmhouse', 'country', 'rustic', 'shabby chic'],
      'bohemian': ['bohemian', 'boho', 'eclectic', 'artistic']
    }
    
    // Check if it's a product first (more specific)
    for (const [productType, keywords] of Object.entries(productKeywords)) {
      if (keywords.some(keyword => lowerResponse.includes(keyword))) {
        // Extract color using frequency scoring (avoid background bias)
        let detectedColor = 'neutral'
        let bestColorScore = 0
        for (const [color, colorKeywordList] of Object.entries(colorKeywords)) {
          const score = colorKeywordList.reduce((acc: number, kw: string) => acc + (lowerResponse.split(kw).length - 1), 0)
          if (score > bestColorScore) {
            bestColorScore = score
            detectedColor = color
          }
        }
        
        // Extract style using frequency scoring
        let detectedStyle = 'modern'
        let bestStyleScore = 0
        for (const [style, styleKeywordList] of Object.entries(styleKeywords)) {
          const score = styleKeywordList.reduce((acc: number, kw: string) => acc + (lowerResponse.split(kw).length - 1), 0)
          if (score > bestStyleScore) {
            bestStyleScore = score
            detectedStyle = style
          }
        }
        
        return {
          type: 'product',
          productDetails: {
            type: productType,
            color: detectedColor,
            style: detectedStyle,
            description: aiResponse.split('.')[0] + '.'
          }
        }
      }
    }
    
    // Check if it's a room space (less specific, fallback) with confidence scoring
    let bestRoom: string | null = null
    let bestScore = 0
    for (const [roomType, keywords] of Object.entries(roomKeywords)) {
      const score = keywords.reduce((acc: number, kw: string) => acc + (lowerResponse.split(kw).length - 1), 0)
      if (score > bestScore) {
        bestScore = score
        bestRoom = roomType
      }
    }
    if (bestRoom) {
      return {
        type: 'room',
        roomType: bestRoom,
        description: aiResponse.split('.')[0] + '.',
        confidence: bestScore
      }
    }
    
    // Fallback - general analysis
    return {
      type: 'general',
      description: aiResponse
    }
  }

  // Helper function to find similar products based on color and style
  const findSimilarProducts = (productDetails: { type: string; color: string; style: string }, count: number = 4) => {
    if (allProducts.length === 0) return []
    
    // First, get products of the same type
    const sameTypeProducts = allProducts.filter(product => {
      const title = product.title.toLowerCase()
      const description = product.description.toLowerCase()
      
      const productTypeKeywords: { [key: string]: string[] } = {
        'sofa': ['sofa', 'couch', 'sectional', 'loveseat'],
        'chair': ['chair', 'armchair', 'accent chair', 'lounge chair'],
        'bed': ['bed', 'bed frame', 'headboard', 'mattress'],
        'table': ['table', 'dining table', 'coffee table', 'side table'],
        'cabinet': ['cabinet', 'tv stand', 'entertainment center', 'storage'],
        'desk': ['desk', 'writing desk', 'computer desk'],
        'nightstand': ['nightstand', 'bedside table', 'side table'],
        'dresser': ['dresser', 'chest of drawers', 'wardrobe']
      }
      
      const keywords = productTypeKeywords[productDetails.type] || []
      return keywords.some(keyword => title.includes(keyword) || description.includes(keyword))
    })
    
    if (sameTypeProducts.length === 0) {
      // Fallback to random products if no same type found
      const shuffled = [...allProducts].sort(() => 0.5 - Math.random())
      return shuffled.slice(0, Math.min(count, allProducts.length))
    }
    
    // Score products based on color and style similarity
    const scoredProducts = sameTypeProducts.map(product => {
      let score = 0
      const title = product.title.toLowerCase()
      const description = product.description.toLowerCase()
      
      // Color matching
      const colorKeywords: { [key: string]: string[] } = {
        'white': ['white', 'cream', 'ivory', 'off-white'],
        'black': ['black', 'charcoal', 'dark', 'ebony'],
        'brown': ['brown', 'wood', 'oak', 'walnut', 'mahogany', 'cherry'],
        'gray': ['gray', 'grey', 'silver', 'slate'],
        'blue': ['blue', 'navy', 'sky blue', 'royal blue'],
        'green': ['green', 'emerald', 'forest green', 'mint'],
        'red': ['red', 'burgundy', 'maroon', 'crimson'],
        'beige': ['beige', 'tan', 'sand', 'neutral'],
        'yellow': ['yellow', 'gold', 'amber', 'mustard'],
        'purple': ['purple', 'violet', 'lavender', 'plum']
      }
      
      const targetColorKeywords = colorKeywords[productDetails.color] || []
      if (targetColorKeywords.some(keyword => title.includes(keyword) || description.includes(keyword))) {
        score += 3
      }
      
      // Style matching
      const styleKeywords: { [key: string]: string[] } = {
        'modern': ['modern', 'contemporary', 'sleek', 'minimalist'],
        'traditional': ['traditional', 'classic', 'vintage', 'antique'],
        'scandinavian': ['scandinavian', 'nordic', 'scandi', 'clean'],
        'industrial': ['industrial', 'rustic', 'metal', 'exposed'],
        'mid-century': ['mid-century', 'retro', 'vintage', '1950s'],
        'farmhouse': ['farmhouse', 'country', 'rustic', 'shabby chic'],
        'bohemian': ['bohemian', 'boho', 'eclectic', 'artistic']
      }
      
      const targetStyleKeywords = styleKeywords[productDetails.style] || []
      if (targetStyleKeywords.some(keyword => title.includes(keyword) || description.includes(keyword))) {
        score += 2
      }
      
      return { ...product, score }
    })
    
    // Sort by score and return top products
    const sortedProducts = scoredProducts.sort((a, b) => b.score - a.score)
    return sortedProducts.slice(0, Math.min(count, sortedProducts.length))
  }

  // Helper function to get product title
  const getProductTitle = (productId: string) => {
    const product = allProducts.find(p => p._id === productId)
    return product?.title || "View Product"
  }

  // Helper function to map keywords to categories and specific product types
  const getCategoryAndProductType = (query: string): { category: string | null, productType: string | null } => {
    const lowerQuery = query.toLowerCase()
    
    // Define detailed keyword mappings with specific product types
    const categoryMappings = {
      'Bedroom': {
        keywords: ['bed', 'bedroom', 'mattress', 'pillow', 'nightstand', 'dresser', 'wardrobe', 'closet', 'sleep', 'bedding', 'bed frame', 'headboard'],
        productTypes: {
          'bed': ['bed', 'bed frame', 'headboard', 'mattress', 'bedding'],
          'nightstand': ['nightstand', 'bedside table', 'side table'],
          'dresser': ['dresser', 'chest of drawers', 'wardrobe', 'closet'],
          'bedroom chair': ['bedroom chair', 'accent chair', 'reading chair']
        }
      },
      'Living Room': {
        keywords: ['sofa', 'couch', 'chair', 'coffee table', 'tv', 'entertainment', 'living room', 'lounge', 'seating', 'cushion', 'sectional', 'armchair', 'ottoman'],
        productTypes: {
          'sofa': ['sofa', 'couch', 'sectional', 'loveseat'],
          'chair': ['chair', 'armchair', 'accent chair', 'lounge chair'],
          'coffee table': ['coffee table', 'side table', 'end table', 'ottoman'],
          'tv stand': ['tv stand', 'tv cabinet', 'entertainment center', 'media console'],
          'bookshelf': ['bookshelf', 'shelf', 'storage unit']
        }
      },
      'Dining & Kitchen': {
        keywords: ['dining', 'kitchen', 'table', 'chair', 'stool', 'cook', 'eat', 'meal', 'food', 'dinner', 'bar stool', 'dining set'],
        productTypes: {
          'dining table': ['dining table', 'table', 'dining set'],
          'dining chair': ['dining chair', 'chair', 'dining set'],
          'bar stool': ['bar stool', 'stool', 'counter stool'],
          'kitchen island': ['kitchen island', 'island', 'counter']
        }
      },
      'Bathroom & Laundry': {
        keywords: ['bathroom', 'bath', 'shower', 'toilet', 'sink', 'mirror', 'laundry', 'wash', 'towel', 'vanity', 'cabinet'],
        productTypes: {
          'vanity': ['vanity', 'bathroom vanity', 'sink cabinet'],
          'mirror': ['mirror', 'bathroom mirror', 'vanity mirror'],
          'cabinet': ['cabinet', 'storage cabinet', 'bathroom cabinet']
        }
      },
      'Office': {
        keywords: ['office', 'desk', 'chair', 'work', 'computer', 'study', 'bookshelf', 'storage', 'workspace', 'desk chair'],
        productTypes: {
          'desk': ['desk', 'writing desk', 'computer desk', 'office desk'],
          'office chair': ['office chair', 'desk chair', 'work chair'],
          'bookshelf': ['bookshelf', 'shelf', 'storage unit']
        }
      },
      'Outdoor': {
        keywords: ['outdoor', 'garden', 'patio', 'deck', 'lawn', 'yard', 'outside', 'exterior', 'patio furniture', 'garden chair'],
        productTypes: {
          'patio chair': ['patio chair', 'garden chair', 'outdoor chair'],
          'patio table': ['patio table', 'outdoor table', 'garden table'],
          'outdoor sofa': ['outdoor sofa', 'patio sofa', 'garden sofa']
        }
      },
      'Entryway & Storage': {
        keywords: ['entryway', 'storage', 'closet', 'shelf', 'cabinet', 'organize', 'entry', 'hallway', 'bookshelf', 'storage unit'],
        productTypes: {
          'bookshelf': ['bookshelf', 'shelf', 'storage shelf'],
          'storage cabinet': ['storage cabinet', 'cabinet', 'storage unit'],
          'entryway table': ['entryway table', 'console table', 'hall table']
        }
      }
    }
    
    // Find matching category
    for (const [category, data] of Object.entries(categoryMappings)) {
      if (data.keywords.some(keyword => lowerQuery.includes(keyword))) {
        // Find specific product type within category
        let productType = null
        for (const [type, typeKeywords] of Object.entries(data.productTypes)) {
          if (typeKeywords.some(keyword => lowerQuery.includes(keyword))) {
            productType = type
            break
          }
        }
        
        console.log(`🎯 Category matched: "${query}" -> "${category}"${productType ? ` (${productType})` : ''}`)
        return { category, productType }
      }
    }
    
    console.log(`❌ No category match for: "${query}"`)
    return { category: null, productType: null }
  }

  // Helper function to get products filtered by category and specific product type
  const getProductsByCategory = (query: string, count: number = 4) => {
    if (allProducts.length === 0) {
      console.log('❌ No products loaded yet')
      return []
    }
    
    const { category, productType } = getCategoryAndProductType(query)
    
    if (category) {
      // Filter products by matched category
      let categoryProducts = allProducts.filter(product => 
        product.category === category
      )
      
      console.log(`📦 Found ${categoryProducts.length} products in category "${category}"`)
      
      // If we have a specific product type, filter further
      if (productType && categoryProducts.length > 0) {
        const specificProducts = categoryProducts.filter(product => {
          const title = product.title.toLowerCase()
          const description = product.description.toLowerCase()
          
          // Check if product title or description contains the specific product type keywords
          const productTypeKeywords: { [key: string]: string[] } = {
            'sofa': ['sofa', 'couch', 'sectional', 'loveseat'],
            'chair': ['chair', 'armchair', 'accent chair', 'lounge chair'],
            'bed': ['bed', 'bed frame', 'headboard', 'mattress'],
            'nightstand': ['nightstand', 'bedside table', 'side table'],
            'dresser': ['dresser', 'chest of drawers', 'wardrobe'],
            'dining table': ['dining table', 'table'],
            'dining chair': ['dining chair', 'chair'],
            'bar stool': ['bar stool', 'stool'],
            'tv stand': ['tv stand', 'tv cabinet', 'entertainment center', 'media console'],
            'desk': ['desk', 'writing desk', 'computer desk'],
            'office chair': ['office chair', 'desk chair'],
            'vanity': ['vanity', 'bathroom vanity'],
            'bookshelf': ['bookshelf', 'shelf', 'storage shelf']
          }
          
          const keywords = productTypeKeywords[productType] || []
          return keywords.some((keyword: string) => title.includes(keyword) || description.includes(keyword))
        })
        
        if (specificProducts.length > 0) {
          console.log(`🎯 Found ${specificProducts.length} specific "${productType}" products`)
          categoryProducts = specificProducts
        } else {
          console.log(`⚠️ No specific "${productType}" products found, showing all "${category}" products`)
        }
      }
      
      if (categoryProducts.length > 0) {
        // Shuffle and take up to 'count' items from the matched category
        const shuffled = [...categoryProducts].sort(() => 0.5 - Math.random())
        const selectedProducts = shuffled.slice(0, Math.min(count, categoryProducts.length))
        console.log(`✅ Returning ${selectedProducts.length} products from "${category}"${productType ? ` (${productType})` : ''}`)
        return selectedProducts
      }
    }
    
    // Fallback to random products if no category match or no products in category
    console.log('🔄 Using fallback: random products')
    const shuffled = [...allProducts].sort(() => 0.5 - Math.random())
    return shuffled.slice(0, Math.min(count, allProducts.length))
  }

  // Helper function to get random products from the loaded products (fallback)
  const getRandomProducts = (count: number = 4) => {
    if (allProducts.length === 0) return []
    
    // Shuffle array and take first 'count' items
    const shuffled = [...allProducts].sort(() => 0.5 - Math.random())
    return shuffled.slice(0, Math.min(count, allProducts.length))
  }

  // Helper function to detect product links
  const isProductLink = (text: string) => {
    return text.includes("http") && (text.includes("/product/") || text.includes("objectId") || text.includes("_id"))
  }

  // Helper function to extract product ID from text
  const extractProductId = (text: string) => {
    const productMatch = text.match(/\/product\/([a-f0-9]{24})/i)
    if (productMatch) return productMatch[1]
    
    const objectIdMatch = text.match(/objectId["\s]*:["\s]*([a-f0-9]{24})/i)
    if (objectIdMatch) return objectIdMatch[1]
    
    const idMatch = text.match(/_id["\s]*:["\s]*["\s]*([a-f0-9]{24})/i)
    if (idMatch) return idMatch[1]
    
    return null
  }

  // Render product card component
  const renderProductCard = (product: { _id: string; title: string; price: number; imageUrl: string }) => {
    const isDark = theme === "dark"
    
    return (
      <TouchableOpacity
        key={product._id}
        onPress={() => router.push(`/product-details/${product._id}`)}
        style={[
          styles.productCardNew,
          {
            backgroundColor: isDark ? "#1C1C1E" : "#FFFFFF",
            shadowColor: "#000",
            shadowOpacity: isDark ? 0.3 : 0.1,
          }
        ]}
      >
        <Image
          source={{ uri: product.imageUrl }}
          style={styles.productCardImageNew}
          resizeMode="cover"
        />
        <View style={styles.productCardContentNew}>
          <Text style={[
            styles.productCardTitleNew,
            { color: isDark ? "#FFFFFF" : "#000000" }
          ]}>
            {product.title}
          </Text>
          <Text style={[
            styles.productCardPrice,
            { color: isDark ? "#3DD598" : colors.primary }
          ]}>
            ${product.price}
          </Text>
        </View>
      </TouchableOpacity>
    )
  }

  const renderMessage = (message: Message, index: number) => {
    const isUser = message.isUser
    const showAvatar = !isUser
    const isDark = theme === "dark"
    
    // Check if message contains product cards
    if (message.products && message.products.length > 0) {
      return (
        <View key={message.id} style={[styles.messageRow, styles.botRow]}>
          {showAvatar && (
            <View style={styles.avatarContainer}>
              <View style={[
                styles.avatar,
                { backgroundColor: isDark ? "#3DD598" : colors.primary }
              ]}>
                <Ionicons name="sparkles" size={18} color="#FFF" />
              </View>
            </View>
          )}
          
          <View style={[
            styles.messageBubble,
            styles.botBubble,
            {
              backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: isDark ? 0.3 : 0.1,
              shadowRadius: 4,
              elevation: 3,
            }
          ]}>
            <Text
              style={[
                styles.designerLead,
                { color: isDark ? "#A1A1AA" : "#6B7280" }
              ]}
            >
              DEKOR • Interior Designer
            </Text>
            <Text style={[
              styles.messageText,
              {
                color: isDark ? "#FFFFFF" : "#000000",
                marginBottom: 12,
              }
            ]}>
              {message.text}
            </Text>
            
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.productScrollView}
              contentContainerStyle={{ paddingHorizontal: 4 }}
            >
              {message.products.map((product) => (
                <View key={product._id} style={{ marginRight: 12 }}>
                  {renderProductCard(product)}
                </View>
              ))}
            </ScrollView>

            {message.followUps && message.followUps.length > 0 && (
              <View style={styles.followUpContainer}>
                <Text
                  style={[
                    styles.followUpTitle,
                    { color: isDark ? "#E4E4E7" : "#1F2937" }
                  ]}
                >
                  Fine-tune the design:
                </Text>
                <View style={styles.followUpChipRow}>
                  {message.followUps.map((followUp, idx) => (
                    <TouchableOpacity
                      key={`${message.id}-followup-${followUp.id}-${idx}`}
                      style={[
                        styles.followUpChip,
                        {
                          backgroundColor: isDark ? "#26262B" : "#EEF2FF",
                          borderColor: isDark ? "#34343A" : "#C7D2FE",
                        }
                      ]}
                      onPress={() => handleFollowUpPress(followUp)}
                      activeOpacity={0.85}
                    >
                      <Text
                        style={[
                          styles.followUpChipText,
                          { color: isDark ? "#D9D9E3" : "#1D4ED8" }
                        ]}
                      >
                        {followUp.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            
            <Text style={[
              styles.timestamp,
              {
                color: isDark ? "#888888" : "#999999",
                marginTop: 8,
              }
            ]}>
              {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </Text>
          </View>
          
          {!showAvatar && <View style={{ width: 40 }} />}
        </View>
      )
    }
    
    // Check if message contains product links (legacy support)
    const productId = extractProductId(message.text)
    const hasProductLink = productId && isProductLink(message.text)
    
    return (
      <View
        key={message.id}
        style={[
          styles.messageRow,
          isUser ? styles.userRow : styles.botRow,
        ]}
      >
        {showAvatar && (
          <View style={styles.avatarContainer}>
            <View style={[
              styles.avatar,
              { backgroundColor: isDark ? "#3DD598" : colors.primary }
            ]}>
              <Ionicons name="sparkles" size={18} color="#FFF" />
            </View>
          </View>
        )}
        
        <View style={[
          styles.messageBubble,
          isUser ? styles.userBubble : styles.botBubble,
          {
            backgroundColor: isUser
              ? (isDark ? "#3DD598" : colors.primary)
              : (isDark ? "#1E1E1E" : "#FFFFFF"),
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDark ? 0.3 : 0.1,
            shadowRadius: 4,
            elevation: 3,
            borderWidth: isUser ? 0 : StyleSheet.hairlineWidth,
            borderColor: isUser ? "transparent" : (isDark ? "#2F2F2F" : "#E5E7EB"),
          }
        ]}>
          {message.image && (
            <Image
              source={{ uri: message.image }}
              style={styles.messageImage}
              resizeMode="cover"
            />
          )}
          
          {/* Product Card for product links (legacy) */}
          {hasProductLink && !isUser && (
            <TouchableOpacity
              onPress={() => router.push(`/product-details/${productId}`)}
              style={[
                styles.productCard,
                {
                  backgroundColor: isDark ? "#2A2A2A" : "#F8F9FA",
                  borderColor: isDark ? "#333" : "#E5E7EB",
                }
              ]}
            >
              <Image
                source={{ uri: getProductImage(productId!) }}
                style={styles.productCardImage}
                resizeMode="cover"
              />
              <View style={styles.productCardContent}>
                <Text style={[
                  styles.productCardTitle,
                  { color: isDark ? "#FFFFFF" : "#000000" }
                ]}>
                  {getProductTitle(productId!)}
                </Text>
                <Text style={[
                  styles.productCardSubtitle,
                  { color: isDark ? "#888" : "#666" }
                ]}>
                  Tap to view details
                </Text>
              </View>
              <Ionicons 
                name="chevron-forward" 
                size={16} 
                color={isDark ? "#999" : "#666"} 
              />
            </TouchableOpacity>
          )}
          
          {!isUser && (
            <Text
              style={[
                styles.designerLead,
                {
                  color: isDark ? "#A1A1AA" : "#6B7280",
                  marginBottom: 6,
                }
              ]}
            >
              DEKOR • Interior Designer
            </Text>
          )}

          <Text style={[
            styles.messageText,
            {
              color: isUser
                ? "#FFFFFF"
                : (isDark ? "#FFFFFF" : "#000000"),
            }
          ]}>
            {message.text}
          </Text>
          {!isUser && message.followUps && message.followUps.length > 0 && (
            <View style={styles.followUpContainer}>
              <Text
                style={[
                  styles.followUpTitle,
                  { color: isDark ? "#E4E4E7" : "#1F2937" }
                ]}
              >
                Fine-tune the design:
              </Text>
              <View style={styles.followUpChipRow}>
                {message.followUps.map((followUp, idx) => (
                  <TouchableOpacity
                    key={`${message.id}-followup-generic-${followUp.id}-${idx}`}
                    style={[
                      styles.followUpChip,
                      {
                        backgroundColor: isDark ? "#26262B" : "#EEF2FF",
                        borderColor: isDark ? "#34343A" : "#C7D2FE",
                      }
                    ]}
                    onPress={() => handleFollowUpPress(followUp)}
                    activeOpacity={0.85}
                  >
                    <Text
                      style={[
                        styles.followUpChipText,
                        { color: isDark ? "#D9D9E3" : "#1D4ED8" }
                      ]}
                    >
                      {followUp.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
          <Text style={[
            styles.timestamp,
            {
              color: isUser
                ? "rgba(255,255,255,0.7)"
                : (isDark ? "#888888" : "#999999"),
            }
          ]}>
            {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
        </View>
        
        {!showAvatar && <View style={{ width: 40 }} />}
      </View>
    )
  }

  const renderTypingIndicator = () => {
    const isDark = theme === "dark"

    return (
      <View style={[styles.messageRow, styles.botRow]}>
        <View style={styles.avatarContainer}>
          <View style={[
            styles.avatar,
            { backgroundColor: isDark ? "#3DD598" : colors.primary }
          ]}>
            <Ionicons name="sparkles" size={18} color="#FFF" />
          </View>
        </View>
        
        <View style={[
          styles.messageBubble,
          styles.botBubble,
          {
            backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDark ? 0.3 : 0.1,
            shadowRadius: 4,
            elevation: 3,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: isDark ? "#2F2F2F" : "#E5E7EB",
          }
        ]}>
          <View style={styles.typingContainer}>
            <View style={styles.typingDotsRow}>
              {typingDotValues.map((dot, idx) => (
                <Animated.View
                  key={`typing-dot-${idx}`}
                  style={[
                    styles.typingDot,
                    {
                      backgroundColor: isDark ? "#999" : "#999",
                      opacity: dot,
                    }
                  ]}
                />
              ))}
            </View>
            <Text
              style={[
                styles.typingLabel,
                { color: isDark ? "#A1A1AA" : "#6B7280" }
              ]}
            >
              Analyzing your space...
            </Text>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </View>
    )
  }

  const isDark = theme === "dark"
  const bgColor = isDark ? "#0A0A0A" : "#F5F5F7"
  const headerBg = isDark ? "#121212" : "#FFFFFF"
  const inputBg = isDark ? "#1C1C1E" : "#FFFFFF"
  const conversationBg = isDark ? "#0F0F10" : "#FAFAFC"

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={headerBg}
      />
      
      {/* Header */}
      <SafeAreaView style={{ backgroundColor: headerBg }}>
        <View style={[
          styles.header,
          {
            backgroundColor: headerBg,
            borderBottomColor: isDark ? "#1E1E1E" : "#E5E7EB",
            paddingTop: Math.max(insets.top, 10),
          }
        ]}>
          <Pressable
            style={styles.backButton}
            onPress={handleBackNavigation}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          >
            <Ionicons name="chevron-back" size={28} color={colors.text} />
          </Pressable>

          <View style={styles.headerCenter}>
            <View style={styles.titleRow}>
              <Ionicons 
                name="sparkles" 
                size={20} 
                color={isDark ? "#3DD598" : colors.primary} 
                style={styles.titleIcon}
              />
              <Text style={[styles.chatTitle, { color: colors.text }]}>
                AI Assistant
              </Text>
            </View>
            <View style={styles.statusRow}>
              <View style={[
                styles.statusDot,
                { backgroundColor: backendConnected ? "#3DD598" : "#FF6B6B" }
              ]} />
              <Text style={[styles.statusText, { color: isDark ? "#888" : "#666" }]}>
                {backendConnected ? 'Online' : 'Connecting...'}
              </Text>
            </View>
            <Text
              style={[
                styles.headerSubtitle,
                { color: isDark ? "#A1A1AA" : "#6B7280" }
              ]}
            >
              Crafted guidance from your virtual interior designer
            </Text>
          </View>

          <View style={{ width: 44 }} />
        </View>
      </SafeAreaView>

      {/* Messages Area */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ?0 : 0}
      >
        <Animated.ScrollView
          ref={scrollViewRef}
          style={[styles.messagesContainer, { backgroundColor: conversationBg }]}
          contentContainerStyle={[
            styles.messagesList,
            { paddingBottom: 20 + Math.max(insets.bottom, 0) + 20 } // Extra padding for bottom nav bar
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          onContentSizeChange={() => {
            setTimeout(() => {
              scrollViewRef.current?.scrollToEnd({ animated: true })
            }, 100)
          }}
        >
          {messages.map((message, index) => renderMessage(message, index))}
          {isTyping && renderTypingIndicator()}
        </Animated.ScrollView>

        {/* Input Bar */}
        <SafeAreaView style={{ backgroundColor: inputBg }}>
          <View
            style={[
              styles.inputContainer,
              {
                backgroundColor: inputBg,
                borderTopColor: isDark ? "#1E1E1E" : "#E5E7EB",
                paddingBottom: Math.max(insets.bottom, 12) + 15, // Extra padding for bottom nav bar
                paddingTop: 12,
              }
            ]}
          >
            <View
              style={[
                styles.inputWrapper,
                {
                  backgroundColor: isDark ? "#2A2A2A" : "#F3F4F6",
                  borderColor: isDark ? "#333" : "#E5E7EB",
                }
              ]}
            >
              <Pressable
                style={styles.iconButton}
                onPress={handleGalleryPress}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons 
                  name="image-outline" 
                  size={22} 
                  color={isDark ? "#999" : "#666"} 
                />
              </Pressable>

              <TextInput
                style={[
                  styles.textInput,
                  { color: colors.text }
                ]}
                placeholder="Type your message..."
                placeholderTextColor={isDark ? "#666" : "#999"}
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={500}
                textAlignVertical="center"
              />
              
              {inputText.trim() ? (
                <Pressable
                  style={[
                    styles.sendButton,
                    {
                      backgroundColor: isDark ? "#3DD598" : colors.primary,
                    }
                  ]}
                  onPress={handleSendMessage}
                  disabled={isSending}
                >
                  {isSending ? (
                    <View style={{ width: 20, height: 20, justifyContent: 'center', alignItems: 'center' }}>
                      <Text style={{ color: '#FFF', fontSize: 12 }}>...</Text>
                    </View>
                  ) : (
                    <Ionicons
                      name="send"
                      size={20}
                      color="#FFF"
                    />
                  )}
                </Pressable>
              ) : (
                <Pressable
                  style={styles.iconButton}
                  onPress={handleCameraPress}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons 
                    name="camera-outline" 
                    size={22} 
                    color={isDark ? "#999" : "#666"} 
                  />
                </Pressable>
              )}
            </View>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  titleIcon: {
    marginRight: 6,
  },
  chatTitle: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
  },
  headerSubtitle: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 0.2,
    textAlign: "center",
  },
  messagesContainer: {
    flex: 1,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  messageRow: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "flex-end",
  },
  userRow: {
    justifyContent: "flex-end",
  },
  botRow: {
    justifyContent: "flex-start",
  },
  avatarContainer: {
    marginRight: 8,
    marginBottom: 2,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  messageBubble: {
    maxWidth: width * 0.75,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  botBubble: {
    borderBottomLeftRadius: 4,
  },
  designerLead: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  messageImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    marginBottom: 8,
    overflow: "hidden",
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 6,
  },
  timestamp: {
    fontSize: 11,
    fontWeight: "500",
  },
  typingContainer: {
    alignItems: "flex-start",
    paddingVertical: 4,
  },
  typingDotsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 3,
  },
  typingLabel: {
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 0.2,
  },
  inputContainer: {
    paddingHorizontal: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 24,
    paddingHorizontal: 4,
    paddingVertical: 4,
    minHeight: 48,
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconButton: {
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginHorizontal: 4,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 4,
  },
  productCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    marginVertical: 8,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  productCardImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  productCardContent: {
    flex: 1,
  },
  productCardTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  productCardSubtitle: {
    fontSize: 12,
  },
  productCardNew: {
    width: 240,
    borderRadius: 16,
    overflow: "hidden",
    marginVertical: 8,
    marginRight: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 4,
  },
  productCardImageNew: {
    width: "100%",
    height: 150,
  },
  productCardContentNew: {
    padding: 10,
  },
  productCardTitleNew: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  productCardPrice: {
    fontSize: 18,
    fontWeight: "700",
  },
  productScrollView: {
    marginHorizontal: -4,
  },
  followUpContainer: {
    marginTop: 16,
  },
  followUpTitle: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },
  followUpChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  followUpChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    marginRight: 8,
    marginBottom: 8,
  },
  followUpChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
})

export default EnhancedChatScreen