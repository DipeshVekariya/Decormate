"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { Platform, __DEV__ } from "react-native"
import { API_CONFIG, getApiUrl } from "../config/api"

// Function to get the correct API URL based on environment
const getProductsApiUrl = () => {
  // Always use the configured base URL from API_CONFIG
  return getApiUrl(API_CONFIG.ENDPOINTS.PRODUCTS)
}

const useFetch = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [data, setData] = useState([])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const apiUrl = getProductsApiUrl()
      console.log("Fetching from:", apiUrl) 
      const response = await axios.get(apiUrl)
      setData(response.data)
      setIsLoading(false)
    } catch (error) {
      console.error("Fetch error:", error.message)
      setError(error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const refetch = () => {
    setIsLoading(true) // Should be true to show loading state
    fetchData()
  }

  return { data, isLoading, error, refetch }
}

export default useFetch

