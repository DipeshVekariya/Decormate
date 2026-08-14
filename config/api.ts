// API Configuration
// Change this IP address to match your backend server
export const API_CONFIG = {
  // Default IP - change this to your backend server IP
  // Using LAN IP for mobile device access
  BASE_URL: 'http://10.0.0.225:3000',
  
  // Alternative IPs for different environments
  // LOCAL: 'http://localhost:3000',
  // LOCAL_NETWORK: 'http://192.168.1.100:3000', // Replace with your local network IP
  // PRODUCTION: 'https://your-production-api.com',
  
  // API Endpoints
  ENDPOINTS: {
    PRODUCTS: '/api/products',
    PRODUCTS_SEARCH: '/api/products/search',
    USERS: '/api/users',
    AUTH: '/api/auth',
    UPLOAD: '/api/upload',
    CHAT: '/api/chat',
    ROOM_ANALYSIS: '/api/room-analysis'
  }
}

// Helper function to get full API URL
export const getApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`
}

// Helper function to update API base URL
export const updateApiBaseUrl = (newBaseUrl: string): void => {
  API_CONFIG.BASE_URL = newBaseUrl
}

// Common API headers
export const API_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
}

// API timeout settings
export const API_TIMEOUT = 10000 // 10 seconds
