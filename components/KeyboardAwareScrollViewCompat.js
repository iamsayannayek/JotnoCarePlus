import React from "react";
import { Platform, ScrollView } from "react-native";

let RNKCScrollView;
try {
  RNKCScrollView = require("react-native-keyboard-controller").KeyboardAwareScrollView;
} catch (e) {
  RNKCScrollView = null;
}

export function KeyboardAwareScrollViewCompat(props) {
  if (Platform.OS === "web" || !RNKCScrollView) {
    return <ScrollView keyboardShouldPersistTaps="handled" {...props} />;
  }
  return <RNKCScrollView {...props} />;
}
