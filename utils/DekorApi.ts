import axios, { AxiosError, AxiosRequestConfig } from "axios"
import * as ImageManipulator from 'expo-image-manipulator'
import { Platform } from 'react-native'

// Configure your backend API URL
// Priority: 1. Environment variable, 2. Fallback to LAN IP
const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://10.0.0.225:5001"

// Configure axios with retry and timeout
const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Accept': 'application/json',
  },
})

// Add request interceptor for logging
axiosInstance.interceptors.request.use(
  (config) => {
    console.log(`🔵 API Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error('❌ Request Error:', error)
    return Promise.reject(error)
  }
)

// Add response interceptor for error handling and retry logic
axiosInstance.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.config.url} - Status: ${response.status}`)
    return response
  },
  async (error: AxiosError) => {
    const config = error.config as AxiosRequestConfig & { _retry?: number }
    
    // Log detailed error
    if (error.response) {
      console.error(`❌ API Error: ${error.response.status}`, error.response.data)
    } else if (error.request) {
      console.error('❌ Network Error: No response received', error.message)
    } else {
      console.error('❌ Request Setup Error:', error.message)
    }

    // Retry logic for network errors (max 3 retries)
    if (!config || !config._retry) {
      config._retry = 0
    }

    if (config._retry < 2 && (!error.response || error.response.status >= 500)) {
      config._retry += 1
      console.log(`🔄 Retrying request (${config._retry}/2)...`)
      await new Promise(resolve => setTimeout(resolve, 1000 * config._retry)) // Exponential backoff
      return axiosInstance(config)
    }

    return Promise.reject(error)
  }
)

/**
 * Checks if the backend server is available
 */
export const checkBackendStatus = async (): Promise<boolean> => {
  try {
    const response = await axiosInstance.get('/health', { timeout: 5000 })
    return response.status === 200
  } catch (error) {
    console.error("Backend status check failed:", error)
    return false
  }
}

/**
 * Validates and converts image if needed (HEIC to JPEG)
 */
const validateAndConvertImage = async (imageUri: string): Promise<string> => {
  try {
    // Check if image is HEIC/HEIF format
    const isHEIC = imageUri.toLowerCase().includes('.heic') || imageUri.toLowerCase().includes('.heif')
    
    if (isHEIC || Platform.OS === 'ios') {
      // Convert to JPEG for compatibility
      console.log('🔄 Converting image to JPEG...')
      const manipResult = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 1920 } }], // Resize to max 1920px width
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      )
      console.log('✅ Image converted to JPEG')
      return manipResult.uri
    }
    
    return imageUri
  } catch (error) {
    console.warn('⚠️ Image conversion failed, using original:', error)
    return imageUri
  }
}

/**
 * Sends a message to the chatbot API using RAG pipeline
 */
export const sendChatMessage = async (
  message: string, 
  userId?: string,
  budget?: string,
  context?: any
): Promise<any> => {
  try {
    const response = await axiosInstance.post('/rag-query', { 
      message,
      userId: userId || 'anonymous',
      budget: budget || 'moderate',
      context: context || {}
    })
    
    if (!response.data.success) {
      throw new Error(response.data.error || 'Unknown error')
    }
    
    return response.data
  } catch (error: any) {
    console.error("Error sending message:", error)
    
    // Format error for user display
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error)
    } else if (error.message) {
      throw new Error(error.message)
    } else {
      throw new Error('Failed to send message. Please check your connection.')
    }
  }
}

/**
 * Sends a message with an image to the chatbot API
 * Properly handles React Native FormData with image validation
 */
export const sendChatMessageWithImage = async (
  message: string,
  imageUri: string,
  userId?: string,
  budget?: string
): Promise<any> => {
  try {
    // Validate and convert image if needed (HEIC to JPEG)
    const processedImageUri = await validateAndConvertImage(imageUri)
    
    // Create FormData for React Native
    const formData = new FormData()
    formData.append('message', message)
    formData.append('userId', userId || 'anonymous')
    formData.append('budget', budget || 'moderate')
    
    // Extract filename from URI
    const uriParts = processedImageUri.split('/')
    const filename = uriParts[uriParts.length - 1] || 'room-image.jpg'
    
    // Determine mime type
    let mimeType = 'image/jpeg'
    if (filename.toLowerCase().endsWith('.png')) {
      mimeType = 'image/png'
    } else if (filename.toLowerCase().endsWith('.gif')) {
      mimeType = 'image/gif'
    }
    
    // Append image with proper React Native format
    // @ts-ignore - React Native FormData typing issue
    formData.append('image', {
      uri: processedImageUri,
      type: mimeType,
      name: filename,
    })
    
    console.log('📤 Uploading image:', filename, mimeType)
    
    const apiResponse = await axiosInstance.post('/rag-query', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 45000, // Longer timeout for image uploads
    })
    
    if (!apiResponse.data.success) {
      throw new Error(apiResponse.data.error || 'Unknown error')
    }
    
    return apiResponse.data
  } catch (error: any) {
    console.error("Error sending message with image:", error)
    
    // Format error for user display
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error)
    } else if (error.message) {
      throw new Error(error.message)
    } else {
      throw new Error('Failed to upload image. Please try again.')
    }
  }
}

/**
 * Simple chat endpoint for quick smoke tests
 * No Pinecone, no Mongo, no image processing
 * Just a quick AI response to test connectivity
 */
export const sendSimpleChatMessage = async (message: string): Promise<any> => {
  try {
    const response = await axiosInstance.post('/chat', { message }, { timeout: 15000 })
    return response.data
  } catch (error: any) {
    console.error("Error sending simple chat message:", error)
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

/**
 * Test backend connectivity
 * Returns true if backend is reachable
 */
export const testBackendConnection = async (): Promise<boolean> => {
  try {
    const response = await axiosInstance.get('/health', { timeout: 5000 })
    console.log("✅ Backend reachable:", response.data)
    return true
  } catch (error) {
    console.error("❌ Backend unreachable:", error)
    return false
  }
}

/**
 * Formats error messages for display
 */
export const formatErrorMessage = (error: any): string => {
  if (typeof error === 'string') {
    return error
  }

  let errorMessage = "⚠️ Error connecting to the AI service. "

  if (error?.response?.data?.error) {
    // Backend returned an error message
    return error.response.data.error
  } else if (error?.response) {
    // The request was made and the server responded with a status code
    // that falls out of the range of 2xx
    errorMessage += `Server error (${error.response.status})`
  } else if (error?.request) {
    // The request was made but no response was received
    errorMessage = "No response from server. Please check your connection and ensure the backend is running."
  } else if (error?.message) {
    // Something happened in setting up the request that triggered an Error
    return error.message
  }

  return errorMessage
}

// Export configured axios instance for other uses
export { axiosInstance, API_URL }

/**
 * Upload image to Cloudinary with compression and extended timeout
 */
export const uploadToCloudinary = async (uri: string): Promise<string> => {
  const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME
  const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET

  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    console.error('Cloudinary env missing: EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME or EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET')
    throw new Error('Cloudinary is not configured. Please set Cloudinary env variables.')
  }

  try {
    // Compress and resize to speed up upload and avoid timeouts
    const manipulated = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 1080 } }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
    )

    const formData = new FormData()
    // @ts-ignore React Native FormData
    formData.append('file', {
      uri: manipulated.uri,
      type: 'image/jpeg',
      name: `upload_${Date.now()}.jpg`,
    })
    formData.append('upload_preset', UPLOAD_PRESET)

    const response = await axios.post(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000, // 60s
      }
    )

    return response.data.secure_url as string
  } catch (error: any) {
    console.error('Error uploading to Cloudinary:', error)
    throw new Error('Failed to upload image. Please try again.')
  }
}

