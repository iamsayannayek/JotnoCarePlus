import React, { useState } from "react";
import {
  StyleSheet, Text, View, Pressable, TextInput, Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useHealth } from "../../contexts/HealthContext";
import Colors from "../../constants/colors";
import { KeyboardAwareScrollViewCompat } from "../../components/KeyboardAwareScrollViewCompat";

const COMMON_SYMPTOMS = [
  'Headache', 'Fever', 'Cough', 'Fatigue', 'Nausea',
  'Dizziness', 'Back Pain', 'Chest Pain', 'Sore Throat', 'Joint Pain',
  'Stomach Cramps', 'Shortness of Breath', 'Skin Rash', 'Insomnia', 'Anxiety',
];

const SEVERITY_LEVELS = [
  { key: 'Mild', color: Colors.success, icon: 'happy-outline' },
  { key: 'Moderate', color: Colors.warning, icon: 'sad-outline' },
  { key: 'Severe', color: Colors.danger, icon: 'alert-circle-outline' },
];

const BODY_AREAS = [
  'Head', 'Chest', 'Abdomen', 'Back', 'Arms', 'Legs', 'Throat', 'Skin', 'General',
];

export default function SymptomCheckScreen() {
  const insets = useSafeAreaInsets();
  const { addSymptom } = useHealth();
  const [name, setName] = useState('');
  const [severity, setSeverity] = useState('');
  const [bodyArea, setBodyArea] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [showCommon, setShowCommon] = useState(true);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter or select a symptom');
      return;
    }
    if (!severity) {
      Alert.alert('Required', 'Please select a severity level');
      return;
    }

    await addSymptom({
      name: name.trim(),
      severity,
      bodyArea: bodyArea || 'General',
      duration: duration.trim(),
      notes: notes.trim(),
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={styles.container}
      contentContainerStyle={{
        paddingBottom: insets.bottom + 40,
        paddingHorizontal: 20,
        paddingTop: 20,
      }}
      bottomOffset={20}
    >
      <View style={styles.introCard}>
        <Ionicons name="fitness" size={28} color={Colors.primary} />
        <View style={styles.introInfo}>
          <Text style={styles.introTitle}>How are you feeling?</Text>
          <Text style={styles.introDesc}>
            Log your symptoms to track patterns and share with your doctor
          </Text>
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Symptom</Text>
        <TextInput
          value={name}
          onChangeText={(text) => {
            setName(text);
            setShowCommon(text.length === 0);
          }}
          placeholder="Describe your symptom"
          placeholderTextColor={Colors.textTertiary}
          style={styles.input}
        />
        {showCommon && (
          <View style={styles.commonGrid}>
            {COMMON_SYMPTOMS.map(s => (
              <Pressable
                key={s}
                onPress={() => {
                  setName(s);
                  setShowCommon(false);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={[styles.commonChip, name === s && styles.commonChipActive]}
              >
                <Text style={[styles.commonChipText, name === s && styles.commonChipTextActive]}>{s}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Severity</Text>
        <View style={styles.severityRow}>
          {SEVERITY_LEVELS.map(s => (
            <Pressable
              key={s.key}
              onPress={() => {
                setSeverity(s.key);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[styles.severityCard, severity === s.key && {
                borderColor: s.color,
                backgroundColor: s.color + '10',
              }]}
            >
              <Ionicons
                name={s.icon}
                size={28}
                color={severity === s.key ? s.color : Colors.textTertiary}
              />
              <Text style={[styles.severityText, severity === s.key && { color: s.color }]}>
                {s.key}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Body Area</Text>
        <View style={styles.chipRow}>
          {BODY_AREAS.map(a => (
            <Pressable
              key={a}
              onPress={() => {
                setBodyArea(a);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[styles.chip, bodyArea === a && styles.chipActive]}
            >
              <Text style={[styles.chipText, bodyArea === a && styles.chipTextActive]}>{a}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>How long have you had this?</Text>
        <TextInput
          value={duration}
          onChangeText={setDuration}
          placeholder="e.g. 2 days, since morning"
          placeholderTextColor={Colors.textTertiary}
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Additional Notes</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="What makes it better or worse? Other details..."
          placeholderTextColor={Colors.textTertiary}
          style={[styles.input, styles.textArea]}
          multiline
          numberOfLines={4}
        />
      </View>

      <Pressable
        onPress={handleSave}
        style={({ pressed }) => [styles.saveBtn, { opacity: pressed ? 0.9 : 1 }]}
      >
        <Ionicons name="checkmark" size={22} color={Colors.textInverse} />
        <Text style={styles.saveBtnText}>Log Symptom</Text>
      </Pressable>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  introCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.primaryFaded,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  introInfo: {
    flex: 1,
  },
  introTitle: {
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
    marginBottom: 4,
  },
  introDesc: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  field: {
    marginBottom: 22,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  commonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  commonChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  commonChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  commonChipText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
  commonChipTextActive: {
    color: Colors.textInverse,
  },
  severityRow: {
    flexDirection: 'row',
    gap: 12,
  },
  severityCard: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 18,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  severityText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textSecondary,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.textInverse,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textInverse,
  },
});
