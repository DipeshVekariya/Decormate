# DecorMate App Startup Guide

## Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (for iOS development) or Android Studio (for Android development)
- Physical device with Expo Go app (for testing on real device)

## Quick Start

### 1. Install Dependencies
```bash
cd DecorMate-Frontend
npm install
```

### 2. Configure Backend IP Address
Edit `config/api.ts` and update the `BASE_URL` to match your backend server:
```typescript
export const API_CONFIG = {
  BASE_URL: 'http://YOUR_IP_ADDRESS:3000', // Change this to your backend IP
  // ... rest of config
}
```

### 3. Start the Development Server
```bash
npm start
```

### 4. Run on Device/Simulator
- **iOS Simulator**: Press `i` in the terminal
- **Android Emulator**: Press `a` in the terminal  
- **Physical Device**: Scan QR code with Expo Go app

## Alternative Startup Methods

### Method 1: Using Expo CLI directly
```bash
npx expo start
```

### Method 2: Using specific platform
```bash
# iOS
npm run ios
# or
npx expo start --ios

# Android
npm run android
# or
npx expo start --android

# Web
npm run web
# or
npx expo start --web
```

### Method 3: Clear cache and start
```bash
npx expo start --clear
```

## Backend Configuration

### Finding Your IP Address
1. **Windows**: Run `ipconfig` in Command Prompt
2. **Mac/Linux**: Run `ifconfig` in Terminal
3. Look for your local network IP (usually starts with 192.168.x.x or 10.x.x.x)

### Update API Configuration
1. Open `config/api.ts`
2. Replace `http://10.48.187.231:3000` with your actual IP address
3. Save the file
4. Restart the development server

## Troubleshooting

### Common Issues

1. **"Module not found" errors**
   ```bash
   npm install
   npx expo install --fix
   ```

2. **Metro bundler issues**
   ```bash
   npx expo start --clear
   ```

3. **Backend connection issues**
   - Check if backend server is running
   - Verify IP address in `config/api.ts`
   - Ensure both devices are on same network

4. **iOS Simulator not opening**
   - Install Xcode from App Store
   - Open Xcode and install iOS Simulator

5. **Android Emulator not working**
   - Install Android Studio
   - Set up Android Virtual Device (AVD)

### Reset Everything
```bash
# Clear all caches
npx expo start --clear
rm -rf node_modules
npm install
```

## Development Tips

1. **Hot Reload**: Changes are automatically reflected
2. **Debug Menu**: Shake device or press `Cmd+D` (iOS) / `Cmd+M` (Android)
3. **Logs**: Check terminal for console logs
4. **Network**: Use same WiFi network for device and computer

## Environment Variables

Create a `.env` file in the root directory:
```
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

## Production Build

```bash
# Build for production
npx expo build:android
npx expo build:ios
```

## Support

If you encounter issues:
1. Check this guide first
2. Check Expo documentation: https://docs.expo.dev/
3. Check React Native documentation: https://reactnative.dev/




