import { Alert } from "react-native"
import * as Linking from "expo-linking"

const AR_APP_OPEN_PATH = "furniturear://open"

type DeepLinkParams = Record<string, string | number | undefined>

export type OpenARAppOptions = {
  item: string | number
  color?: string
  /**
   * Additional query parameters to forward to the Furniture AR app.
   */
  additionalParams?: DeepLinkParams
}

const buildQueryString = (params: DeepLinkParams): string => {
  const query = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      query.append(key, String(value))
    }
  })

  const queryString = query.toString()
  return queryString ? `?${queryString}` : ""
}

export const buildFurnitureARUrl = (params: DeepLinkParams): string => {
  return `${AR_APP_OPEN_PATH}${buildQueryString(params)}`
}

export const openARApp = async ({ item, color, additionalParams }: OpenARAppOptions): Promise<void> => {
  try {
    const returnUrl = Linking.createURL("ar/return")
    const params: DeepLinkParams = {
      item,
      color,
      returnUrl,
      ...additionalParams,
    }

    const url = buildFurnitureARUrl(params)
    await Linking.openURL(url)
  } catch (error) {
    console.error("Failed to open Furniture AR app", error)
    Alert.alert(
      "AR App Unavailable",
      "Could not open AR app. Please make sure the Furniture AR app is installed.",
    )
  }
}


