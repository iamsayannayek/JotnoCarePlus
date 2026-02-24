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

const RECORD_TYPES = [
  'Diagnosis', 'Lab Test', 'Prescription', 'Vaccination', 'Surgery', 'Allergy', 'Other',
];

const RECORD_ICONS = {
  'Diagnosis': 'medical-outline',
  'Lab Test': 'flask-outline',
  'Prescription': 'document-text-outline',
  'Vaccination': 'shield-checkmark-outline',
  'Surgery': 'cut-outline',
  'Allergy': 'warning-outline',
  'Other': 'folder-outline',
};

const RECORD_COLORS = {
  'Diagnosis': Colors.info,
  'Lab Test': Colors.accent,
  'Prescription': Colors.primary,
  'Vaccination': Colors.success,
  'Surgery': Colors.danger,
  'Allergy': '#EC4899',
  'Other': Colors.textSecondary,
};

export default function AddRecordScreen() {
  const insets = useSafeAreaInsets();
  const { addRecord, doctors } = useHealth();
  const [title, setTitle] = useState('');
  const [type, setType] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [doctorId, setDoctorId] = useState('');
  const [notes, setNotes] = useState('');

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Required', 'Please enter a title');
      return;
    }
    if (!type) {
      Alert.alert('Required', 'Please select a record type');
      return;
    }

    await addRecord({
      title: title.trim(),
      type,
      date,
      doctorId: doctorId || null,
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
      <View style={styles.field}>
        <Text style={styles.label}>Record Title</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Blood Test Results"
          placeholderTextColor={Colors.textTertiary}
          style={styles.input}
          autoFocus
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Record Type</Text>
        <View style={styles.typeGrid}>
          {RECORD_TYPES.map(t => {
            const icon = RECORD_ICONS[t];
            const color = RECORD_COLORS[t];
            const isSelected = type === t;
            return (
              <Pressable
                key={t}
                onPress={() => {
                  setType(t);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={[styles.typeCard, isSelected && { borderColor: color, backgroundColor: color + '10' }]}
              >
                <View style={[styles.typeIcon, { backgroundColor: (isSelected ? color : Colors.textTertiary) + '15' }]}>
                  <Ionicons name={icon} size={20} color={isSelected ? color : Colors.textTertiary} />
                </View>
                <Text style={[styles.typeText, isSelected && { color }]}>{t}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Date</Text>
        <TextInput
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={Colors.textTertiary}
          style={styles.input}
        />
      </View>

      {doctors.length > 0 && (
        <View style={styles.field}>
          <Text style={styles.label}>Related Doctor (optional)</Text>
          <View style={styles.chipRow}>
            {doctors.map(doc => (
              <Pressable
                key={doc.id}
                onPress={() => {
                  setDoctorId(doctorId === doc.id ? '' : doc.id);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={[styles.chip, doctorId === doc.id && styles.chipActive]}
              >
                <Text style={[styles.chipText, doctorId === doc.id && styles.chipTextActive]}>
                  Dr. {doc.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <View style={styles.field}>
        <Text style={styles.label}>Notes</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Additional details, results, etc."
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
        <Text style={styles.saveBtnText}>Save Record</Text>
      </Pressable>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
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
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  typeCard: {
    width: '30%',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    gap: 8,
  },
  typeIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textSecondary,
    textAlign: 'center',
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
