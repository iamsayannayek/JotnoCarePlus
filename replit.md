# JotnoCare - Personal Health Management App

## Overview
JotnoCare is a comprehensive personal health management mobile application built with Expo React Native. It helps users manage medicines, doctors, health records, and symptoms in one centralized platform.

## Tech Stack
- **Frontend**: Expo React Native (all .js files, no .tsx/.ts/.jsx)
- **Routing**: Expo Router (file-based routing)
- **State Management**: React Context API (HealthContext)
- **Storage**: AsyncStorage (local persistence)
- **UI**: Custom components with Inter font family
- **Icons**: @expo/vector-icons (Ionicons, MaterialCommunityIcons)

## Project Structure
```
app/
  _layout.js              # Root layout with providers
  (tabs)/
    _layout.js            # Tab layout (5 tabs with liquid glass support)
    index.js              # Dashboard/Home
    medicines.js          # Medicine list
    doctors.js            # Doctor list
    records.js            # Health records & symptoms
    profile.js            # Profile & health insights
  medicine/
    add.js                # Add medicine form (modal)
    [id].js               # Medicine detail screen
  doctor/
    add.js                # Add doctor form (modal)
    [id].js               # Doctor detail screen
  record/
    add.js                # Add health record (modal)
    symptom-check.js      # Symptom questionnaire (modal)

components/
  ErrorBoundary.js        # Error boundary component
  ErrorFallback.js        # Error fallback UI
  KeyboardAwareScrollViewCompat.js

constants/
  colors.js               # Theme colors (teal primary)

contexts/
  HealthContext.js         # Main context with all CRUD operations

lib/
  query-client.js          # React Query client
  storage.js               # AsyncStorage helpers
```

## Core Features
- **Dashboard**: Health overview, quick actions, today's medicines with take/skip
- **Medicine Management**: Add/view/delete medicines, autocomplete, dosage/frequency, linked doctors, adherence tracking
- **Doctor Management**: Add/view/delete doctors, specializations, contact info, linked medicines
- **Health Records**: Medical records by type (Diagnosis, Lab Test, etc.), symptom logging with severity
- **Profile**: User profile with blood type, health stats, adherence insights

## Color Theme
- Primary: Teal (#0D9488)
- Accent: Amber (#F59E0B)
- Danger: Red (#EF4444)
- Success: Green (#10B981)
- Background: Light gray (#F8FAFB)

## Key Dependencies
- expo-crypto (for UUID generation)
- @expo-google-fonts/inter (typography)
- expo-haptics (touch feedback)
- @react-native-async-storage/async-storage (data persistence)
- @tanstack/react-query (API client ready for backend)
