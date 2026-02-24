import React from "react";
import { reloadAppAsync } from "expo";
import { StyleSheet, View, Pressable, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Colors from "../constants/colors";

export function ErrorFallback({ error, resetError }) {
  const insets = useSafeAreaInsets();

  const handleRestart = async () => {
    try {
      await reloadAppAsync();
    } catch (restartError) {
      console.error("Failed to restart app:", restartError);
      resetError();
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <Feather name="alert-circle" size={48} color={Colors.danger} />
        </View>
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.message}>Please reload the app to continue.</Text>
        <Pressable
          onPress={handleRestart}
          style={({ pressed }) => [styles.button, { opacity: pressed ? 0.9 : 1 }]}
        >
          <Text style={styles.buttonText}>Try Again</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  content: {
    alignItems: "center",
    gap: 16,
    width: "100%",
    maxWidth: 600,
  },
  iconWrap: {
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    marginTop: 8,
  },
  buttonText: {
    color: Colors.textInverse,
    fontWeight: "600",
    fontSize: 16,
  },
});
