<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Personal Focus Dashboard

A powerful personal productivity app to organize and prioritize what matters most. Built with React, TypeScript, and Vite, with native iOS support via Capacitor.

View your app in AI Studio: https://ai.studio/apps/drive/1Y4zfzAAGf5THH1pj6llRm1CuSoFMkiPT

## Run Locally

**Prerequisites:**  Node.js

1. Install dependencies:
   ```bash
   npm install
   ```
2. (Optional) Set up Gemini API key for AI features:
   ```bash
   cp .env.example .env
   # Edit .env and add your API key from https://aistudio.google.com/app/apikey
   ```
3. Run the app:
   ```bash
   npm run dev
   ```

## Deploy to iPhone

This app is ready for iOS deployment! See **[IOS_DEPLOYMENT.md](IOS_DEPLOYMENT.md)** for detailed instructions.

**Quick start:**
1. Transfer this project to your Mac
2. Install dependencies: `npm install`
3. (Optional) Set up Gemini API key: `cp .env.example .env` and edit
4. Deploy to iPhone: `npm run ios:deploy`

**Requirements:**
- Mac with Xcode installed
- iPhone with USB cable or same WiFi network
- Apple Developer Account (free account works for personal testing)

## Available Scripts

### Web Development
- `npm run dev` - Run development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### iOS Development
- `npm run ios:deploy` - Build and open in Xcode (one command!)
- `npm run ios:build` - Build web app and sync to iOS
- `npm run ios:open` - Open iOS project in Xcode
- `npm run ios:sync` - Sync web assets to iOS

## Features

- ✨ Organize tasks into focus areas
- 📊 Multiple visualization modes (Importance, Time Investment)
- 📝 Natural language todo extraction with Gemini AI
- 🎯 Priority tracking and time estimation
- 🗑️ Smart deleted items bin with auto-purge
- 💾 Automatic local storage persistence
- 📱 Native iOS app support
- 🎨 Beautiful dark mode interface
- ♿ Accessible and mobile-optimized

## Tech Stack

- **Frontend:** React 19, TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **AI Integration:** Google Gemini API
- **Mobile:** Capacitor (iOS native wrapper)
- **Storage:** localStorage

## Project Structure

```
├── components/          # React components
├── data/               # Initial data and constants
├── services/           # Gemini AI service
├── ios/                # iOS native project (Capacitor)
├── dist/               # Built web assets
├── App.tsx             # Main app component
├── types.ts            # TypeScript type definitions
├── capacitor.config.ts # Capacitor configuration
└── IOS_DEPLOYMENT.md   # iOS deployment guide
```
