import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { HealthProvider } from "../contexts/HealthContext";
import { queryClient } from "../lib/query-client";
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from "@expo-google-fonts/inter";

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="medicine/add"
        options={{
          title: "Add Medicine",
          presentation: "modal",
          headerShown: true,
          headerTintColor: '#0D9488',
        }}
      />
      <Stack.Screen
        name="medicine/[id]"
        options={{
          title: "Medicine Details",
          headerShown: true,
          headerTintColor: '#0D9488',
        }}
      />
      <Stack.Screen
        name="doctor/add"
        options={{
          title: "Add Doctor",
          presentation: "modal",
          headerShown: true,
          headerTintColor: '#0D9488',
        }}
      />
      <Stack.Screen
        name="doctor/[id]"
        options={{
          title: "Doctor Details",
          headerShown: true,
          headerTintColor: '#0D9488',
        }}
      />
      <Stack.Screen
        name="record/add"
        options={{
          title: "Add Record",
          presentation: "modal",
          headerShown: true,
          headerTintColor: '#0D9488',
        }}
      />
      <Stack.Screen
        name="record/symptom-check"
        options={{
          title: "Symptom Check",
          presentation: "modal",
          headerShown: true,
          headerTintColor: '#0D9488',
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <KeyboardProvider>
            <HealthProvider>
              <RootLayoutNav />
            </HealthProvider>
          </KeyboardProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
