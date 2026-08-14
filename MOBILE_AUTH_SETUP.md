# Mobile Authentication Setup Guide

## Overview
This guide helps you complete the setup for Google and Facebook sign-in on iOS and Android devices.

## ✅ Completed Steps
- ✅ Installed native authentication packages (`@react-native-google-signin/google-signin` and `react-native-fbsdk-next`)
- ✅ Updated `app.json` with proper OAuth configurations
- ✅ Updated environment variables in `.env` and `eas.json`
- ✅ Updated `authContext.tsx` to use native authentication libraries
- ✅ Created template `GoogleService-Info.plist` for iOS

## 🔧 Required Setup Steps

### 1. Configure Firebase Console for Mobile Platforms

#### For iOS:
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project "decormate-37"
3. Go to Project Settings > General
4. In the "Your apps" section, click "Add app" > iOS
5. Enter bundle ID: `com.realityRifters.DecorMate`
6. Register the app and download the `GoogleService-Info.plist`
7. Replace the template file in your project root with the real one
8. Copy the iOS client ID from the downloaded plist file
9. Update your `.env` file:
   ```
   EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID="YOUR_ACTUAL_IOS_CLIENT_ID"
   ```

#### For Android:
1. In Firebase Console, go to Project Settings > General
2. In the "Your apps" section, find your Android app or click "Add app" > Android
3. Enter package name: `com.realityRifters.DecorMate`
4. Download the `google-services.json` and replace the existing one
5. The Android client ID should already be configured, but verify it matches what's in the file

### 2. Configure Facebook App for Mobile Platforms

1. Go to [Facebook for Developers](https://developers.facebook.com/)
2. Select your app (ID: 1714089062877403)
3. Go to Settings > Basic
4. In the "App Domains" section, add your domains
5. Go to Facebook Login > Settings
6. In "Valid OAuth Redirect URIs", add:
   - For iOS: `fb1714089062877403://authorize`
   - For Android: `fb1714089062877403://authorize`
7. Get your Facebook Client Token:
   - Go to Settings > Advanced
   - Copy the "Client Token"
   - Update your `.env` file:
     ```
     EXPO_PUBLIC_FACEBOOK_CLIENT_TOKEN="YOUR_ACTUAL_CLIENT_TOKEN"
     ```

### 3. Update EAS Configuration

Update the same values in your `eas.json` for all environments (development, preview, production):
- Replace `REPLACE_WITH_IOS_CLIENT_ID` with your actual iOS client ID
- Replace `REPLACE_WITH_FACEBOOK_CLIENT_TOKEN` with your actual Facebook client token

### 4. Platform-Specific Configuration

#### iOS Additional Steps:
1. Ensure your iOS bundle identifier is set correctly in `app.json`
2. The URL schemes are already configured in `app.json`
3. When you build with EAS, the GoogleService-Info.plist will be included automatically

#### Android Additional Steps:
1. The google-services.json is already configured in `app.json`
2. The Facebook App ID is configured in the plugin settings

## 🏗️ Building and Testing

### Development Build:
```bash
# For development testing
npx eas build --profile development --platform android
npx eas build --profile development --platform ios
```

### Testing the Authentication:
1. Install the development build on your device
2. Test Google sign-in - should now use native Google Sign-In UI
3. Test Facebook sign-in - should now use native Facebook Login UI
4. Both should work without showing mock users

## 🔍 Debugging

### Common Issues:

1. **Google Sign-In fails with "No client found"**:
   - Verify the iOS client ID is correct in your `.env`
   - Check that the GoogleService-Info.plist is valid

2. **Facebook Login fails**:
   - Verify the Facebook App ID and Client Token are correct
   - Check that your app is not in development mode in Facebook Console (for production)

3. **"Play Services not available" on Android**:
   - This is normal for emulators without Google Play Services
   - Test on a real device with Google Play Services

### Logs to Monitor:
- Look for "Google Sign-in configured for native platform"
- Look for "Native Google authentication successful!"
- Look for "Native Facebook authentication successful!"

## 📱 Final Testing Checklist

- [ ] Google sign-in works on iOS
- [ ] Google sign-in works on Android
- [ ] Facebook sign-in works on iOS
- [ ] Facebook sign-in works on Android
- [ ] Authentication persists after app restart
- [ ] Users can sign out properly
- [ ] Web version still works as before

## 🚀 Production Deployment

1. Update all placeholder values in `eas.json` production environment
2. Ensure Facebook app is switched from development to production mode
3. Build production versions:
   ```bash
   npx eas build --profile production --platform ios
   npx eas build --profile production --platform android
   ```

## 📝 Notes

- The current implementation falls back gracefully - if native authentication fails, it won't crash
- Web authentication continues to work as before using Firebase popup authentication
- All authentication flows are integrated with your existing MongoDB sync logic
- User data is properly stored in AsyncStorage for offline capabilities

## 🆘 Need Help?

If you encounter issues:
1. Check the Metro logs for authentication errors
2. Verify your Firebase project settings
3. Ensure Facebook app settings are correct
4. Test on real devices rather than simulators when possible
