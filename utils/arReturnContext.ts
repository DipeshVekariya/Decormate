import AsyncStorage from "@react-native-async-storage/async-storage"

const STORAGE_KEY = "ar_return_context"

export type ARReturnContext = {
  referrerPath?: string | null
  productPath?: string | null
  timestamp: number
}

export const saveARReturnContext = async (context: ARReturnContext) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(context))
  } catch (error) {
    console.warn("Failed to persist AR return context", error)
  }
}

export const consumeARReturnContext = async (): Promise<ARReturnContext | null> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return null
    }

    await AsyncStorage.removeItem(STORAGE_KEY)
    return JSON.parse(raw) as ARReturnContext
  } catch (error) {
    console.warn("Failed to read AR return context", error)
    return null
  }
}


