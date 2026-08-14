import type React from "react"
import type { Ionicons } from "@expo/vector-icons"

// Type for valid Ionicons names
export type IoniconsName = React.ComponentProps<typeof Ionicons>["name"]

// Function to safely cast a string to an Ionicons name
export function ionIconName(name: string): IoniconsName {
  return name as IoniconsName
}

