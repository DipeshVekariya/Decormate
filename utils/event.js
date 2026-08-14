// utils/events.js - Create a new file for event handling

import { DeviceEventEmitter } from "react-native";

// Define event names
export const PROFILE_UPDATED_EVENT = "PROFILE_UPDATED";
export const WISHLIST_UPDATED_EVENT = "WISHLIST_UPDATED";

// Helper function to emit profile update event
export const emitProfileUpdate = (data = {}) => {
  DeviceEventEmitter.emit(PROFILE_UPDATED_EVENT, data);
};

// Helper function to emit wishlist update event
export const emitWishlistUpdate = (data = {}) => {
  DeviceEventEmitter.emit(WISHLIST_UPDATED_EVENT, data);
};