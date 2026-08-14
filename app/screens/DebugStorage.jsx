"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { COLORS, SIZES } from "../constants/index"

const DebugStorage = () => {
  const [storageItems, setStorageItems] = useState({})
  const [loading, setLoading] = useState(true)

  const loadStorageData = async () => {
    try {
      setLoading(true)
      const keys = await AsyncStorage.getAllKeys()
      const result = await AsyncStorage.multiGet(keys)

      const storageData = {}
      result.forEach(([key, value]) => {
        try {
          storageData[key] = JSON.parse(value)
        } catch (e) {
          storageData[key] = value
        }
      })

      setStorageItems(storageData)
      setLoading(false)
    } catch (error) {
      console.error("Error loading storage data:", error)
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStorageData()
  }, [])

  const clearAllStorage = async () => {
    try {
      await AsyncStorage.clear()
      alert("Storage cleared successfully")
      loadStorageData()
    } catch (error) {
      console.error("Error clearing storage:", error)
      alert("Failed to clear storage")
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AsyncStorage Debug</Text>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={loadStorageData}>
          <Text style={styles.buttonText}>Refresh</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.clearButton]} onPress={clearAllStorage}>
          <Text style={styles.buttonText}>Clear All</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <Text style={styles.loadingText}>Loading storage data...</Text>
      ) : (
        <ScrollView style={styles.scrollView}>
          {Object.keys(storageItems).length === 0 ? (
            <Text style={styles.emptyText}>No items in AsyncStorage</Text>
          ) : (
            Object.entries(storageItems).map(([key, value]) => (
              <View key={key} style={styles.itemContainer}>
                <Text style={styles.itemKey}>{key}</Text>
                <Text style={styles.itemValue}>{JSON.stringify(value, null, 2)}</Text>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SIZES.medium,
    backgroundColor: COLORS.lightWhite,
  },
  title: {
    fontSize: SIZES.large,
    fontFamily: "bold",
    marginBottom: SIZES.medium,
    color: COLORS.primary,
  },
  buttonContainer: {
    flexDirection: "row",
    marginBottom: SIZES.medium,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: SIZES.small,
    borderRadius: SIZES.small,
    marginRight: SIZES.small,
  },
  clearButton: {
    backgroundColor: "red",
  },
  buttonText: {
    color: COLORS.lightWhite,
    fontFamily: "medium",
  },
  loadingText: {
    fontSize: SIZES.medium,
    fontFamily: "regular",
    color: COLORS.gray,
  },
  scrollView: {
    flex: 1,
  },
  emptyText: {
    fontSize: SIZES.medium,
    fontFamily: "regular",
    color: COLORS.gray,
    textAlign: "center",
    marginTop: SIZES.large,
  },
  itemContainer: {
    marginBottom: SIZES.medium,
    padding: SIZES.small,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.small,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  itemKey: {
    fontSize: SIZES.medium,
    fontFamily: "bold",
    color: COLORS.primary,
    marginBottom: SIZES.xSmall,
  },
  itemValue: {
    fontSize: SIZES.small,
    fontFamily: "regular",
    color: COLORS.gray,
  },
})

export default DebugStorage

