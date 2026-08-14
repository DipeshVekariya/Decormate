// utils/logger.js - Enhanced custom logger to suppress specific errors

// Original console methods
const originalConsoleError = console.error;
const originalConsoleLog = console.log;

// Use partial matches for more flexible error suppression
const errorPatterns = [
  "Error fetching user from MongoDB",
  "Error creating user in MongoDB",
  "Error fetching wishlist",
  "Error checking wishlist status",
  "Request failed with status code 404",
  "AxiosError",
  "MongoDB user not found"
];

// List of log messages to suppress
const logPatterns = [
  "User not found in MongoDB",
  "creating new user",
  "MongoDB user creation"
];

// Override console.error with more flexible pattern matching
console.error = function(message, ...args) {
  // Convert message to string if it's not already
  const messageStr = typeof message === 'string' ? message : String(message);
  
  // Check if this is an error we want to suppress
  if (errorPatterns.some(pattern => messageStr.includes(pattern))) {
    // Completely suppress the error
    return;
  }
  
  // Otherwise, pass through to the original console.error
  originalConsoleError.apply(console, [message, ...args]);
};

// Override console.log with more flexible pattern matching
console.log = function(message, ...args) {
  // Convert message to string if it's not already
  const messageStr = typeof message === 'string' ? message : String(message);
  
  // Check if this is a message we want to suppress
  if (logPatterns.some(pattern => messageStr.includes(pattern))) {
    // Completely suppress the log
    return;
  }
  
  // Otherwise, pass through to the original console.log
  originalConsoleLog.apply(console, [message, ...args]);
};

// Function to enable full logging (for debugging)
export const enableFullLogging = () => {
  console.error = originalConsoleError;
  console.log = originalConsoleLog;
};

// Function to disable error suppression
export const disableErrorSuppression = () => {
  console.error = originalConsoleError;
};

// Function to disable log suppression
export const disableLogSuppression = () => {
  console.log = originalConsoleLog;
};

// Export the original console methods for direct access if needed
export const originalConsole = {
  error: originalConsoleError,
  log: originalConsoleLog,
};