#!/bin/bash

# DecorMate App Startup Script
echo "🚀 Starting DecorMate App..."

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if Expo CLI is installed
if ! command -v expo &> /dev/null; then
    echo "📱 Installing Expo CLI..."
    npm install -g @expo/cli
fi

# Clear any existing cache
echo "🧹 Clearing cache..."
npx expo start --clear

echo "✅ App started! Use the QR code to connect your device or press 'i' for iOS simulator, 'a' for Android emulator"




