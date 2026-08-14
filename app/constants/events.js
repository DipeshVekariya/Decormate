// App-wide event constants to avoid circular dependencies

// Wishlist events
export const WISHLIST_UPDATED_EVENT = "WISHLIST_UPDATED";
export const WISHLIST_ITEM_CHANGED_EVENT = "wishlist_item_changed";

// Cache keys
export const WISHLIST_ITEMS_CACHE = "wishlist_items_cache";
export const WISHLIST_COUNT_CACHE = "wishlist_count_cache";
export const USER_LOCATION_KEY = "user_location";

// Default export to satisfy Expo Router requirements
const Events = {
  WISHLIST_UPDATED_EVENT,
  WISHLIST_ITEM_CHANGED_EVENT,
  WISHLIST_ITEMS_CACHE,
  WISHLIST_COUNT_CACHE,
  USER_LOCATION_KEY
};

export default Events;
