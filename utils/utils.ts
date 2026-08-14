/**
 * Simple utility functions for the app
 */

/**
 * Formats a date to a readable string
 */
export const formatDate = (date: Date): string => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }
  
  /**
   * Truncates a string to a specified length
   */
  export const truncateString = (str: string, length: number): string => {
    if (str.length <= length) return str
    return str.slice(0, length) + "..."
  }
  
  /**
   * Generates a random ID
   */
  export const generateId = (): string => {
    return Math.random().toString(36).substring(2, 15)
  }
  
  