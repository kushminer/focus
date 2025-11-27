# iOS Deployment Guide

This guide will help you deploy the Focus Dashboard app to your iPhone.

## Prerequisites

1. **Mac with macOS** (required for iOS development)
2. **Xcode** (download from Mac App Store)
3. **Apple Developer Account** (free account works for testing on your own device)
4. **iPhone** with a USB cable or same WiFi network
5. **Node.js** installed on your Mac

## Initial Setup on Your Mac

1. Clone this repository to your Mac
2. Install dependencies:
   ```bash
   npm install
   ```

## Configure Gemini API Key (Optional)

The app includes AI-powered features that use Google's Gemini API. This is **optional** - the app works perfectly fine without it, but you'll miss out on:
- Natural language todo extraction
- AI-generated strategic summaries

To enable AI features:

1. **Get a Gemini API key:**
   - Visit https://aistudio.google.com/app/apikey
   - Sign in with your Google account
   - Click "Create API Key"
   - Copy your API key

2. **Create a .env file:**
   ```bash
   cp .env.example .env
   ```

3. **Add your API key to .env:**
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```

4. **Important:** You must set this API key **before building** the app, as it's embedded during the build process.

**Note:** If you skip this step, the AI features won't work, but all other functionality (task management, priorities, etc.) will work normally.

## Building and Deploying to iPhone

### Option 1: Quick Deploy (Recommended)

Run this single command to build and open in Xcode:
```bash
npm run ios:deploy
```

This will:
- Build the web app for production
- Sync assets to the iOS project
- Open the project in Xcode

### Option 2: Step-by-Step

1. **Build the web app:**
   ```bash
   npm run build
   ```

2. **Sync with iOS:**
   ```bash
   npm run ios:sync
   ```

3. **Open in Xcode:**
   ```bash
   npm run ios:open
   ```

## Xcode Configuration

Once Xcode opens:

1. **Select your Team:**
   - Click on the project name in the left sidebar
   - Under "Signing & Capabilities" tab
   - Select your Apple ID under "Team"
   - Xcode will automatically manage signing

2. **Connect your iPhone:**
   - Connect via USB or WiFi
   - Select your device from the device dropdown (top left, next to the play button)

3. **Trust your device:**
   - On first connection, you'll need to trust the computer on your iPhone
   - Go to Settings > General > VPN & Device Management
   - Trust your developer certificate

4. **Build and Run:**
   - Click the Play button (▶️) in Xcode or press Cmd+R
   - The app will install and launch on your iPhone

## App Configuration

### Bundle ID
The app uses the bundle ID: `com.focusdashboard.app`

If you need to change it:
1. Edit `capacitor.config.ts`
2. Change the `appId` value
3. Run `npm run ios:sync`
4. Update in Xcode: Project > Target > General > Bundle Identifier

### App Name
Current name: **Focus Dashboard**

To change:
1. Edit `capacitor.config.ts`
2. Change the `appName` value
3. Run `npm run ios:sync`

### App Icon
To add a custom app icon:
1. Create app icons (1024x1024 PNG recommended)
2. Use [AppIcon.co](https://appicon.co/) to generate all required sizes
3. In Xcode: Open `ios/App/App/Assets.xcassets/AppIcon.appiconset`
4. Drag and drop your icon images
5. Rebuild the app

## Development Workflow

When you make changes to your React code:

1. **Rebuild and sync:**
   ```bash
   npm run ios:build
   ```

2. **In Xcode, rebuild:**
   - Press Cmd+R or click the Play button
   - The app will update on your iPhone

## Important Notes

### Local Storage
- Your app data is stored in localStorage
- Data persists between app sessions
- Deleting the app will delete all data

### API Keys
- If your app uses the Gemini API, you'll need to set the API key
- The app should handle this through its UI
- API calls work the same on iOS as on web

### Network Requests
- The app uses HTTPS for all external requests
- Ensure your iPhone has internet access for API calls

## Troubleshooting

### Build Errors in Xcode
1. **Clean build folder:** Product > Clean Build Folder (Cmd+Shift+K)
2. **Delete derived data:** Xcode > Settings > Locations > Derived Data (click arrow and delete)
3. Run `npm run ios:sync` again

### App Won't Install on iPhone
1. Check that your Apple ID is signed in: Xcode > Settings > Accounts
2. Ensure device is selected (not simulator)
3. Trust your developer certificate on iPhone: Settings > General > VPN & Device Management

### Code Signing Issues
1. In Xcode: Project > Signing & Capabilities
2. Enable "Automatically manage signing"
3. Select your team
4. If errors persist, try changing the bundle ID to something unique

### App Crashes on Launch
1. Check Xcode console for error messages
2. Ensure web assets are synced: `npm run ios:sync`
3. Clean and rebuild in Xcode

### White Screen on Launch
1. Check that the build completed: `npm run build`
2. Verify dist folder exists and has content
3. Re-sync: `npm run ios:sync`
4. Check browser console in Xcode while app runs

## Publishing to App Store (Optional)

If you want to publish to the App Store:

1. **Enroll in Apple Developer Program** ($99/year)
2. **Prepare app metadata:**
   - Screenshots
   - Description
   - Privacy policy
   - App icon

3. **Archive the app:**
   - In Xcode: Product > Archive
   - Upload to App Store Connect

4. **Submit for review** through App Store Connect

## Useful Commands

```bash
# Build web app and sync to iOS
npm run ios:build

# Open project in Xcode
npm run ios:open

# Sync changes without rebuilding
npm run ios:sync

# Full deployment (build + sync + open)
npm run ios:deploy
```

## Additional Resources

- [Capacitor iOS Documentation](https://capacitorjs.com/docs/ios)
- [Apple Developer Documentation](https://developer.apple.com/documentation/)
- [Xcode User Guide](https://developer.apple.com/documentation/xcode)

## Support

For issues specific to:
- **Capacitor:** Check [Capacitor docs](https://capacitorjs.com/docs)
- **Xcode:** Check [Apple Developer Forums](https://developer.apple.com/forums/)
- **App functionality:** Check the main README.md
