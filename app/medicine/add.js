import React, { useState } from "react";
import {
  StyleSheet, Text, View, Pressable, TextInput, Platform, Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useHealth } from "../../contexts/HealthContext";
import Colors from "../../constants/colors";
import { KeyboardAwareScrollViewCompat } from "../../components/KeyboardAwareScrollViewCompat";

const COMMON_MEDICINES = [
  'Paracetamol', 'Ibuprofen', 'Amoxicillin', 'Omeprazole', 'Metformin',
  'Atorvastatin', 'Amlodipine', 'Cetirizine', 'Pantoprazole', 'Azithromycin',
  'Losartan', 'Aspirin', 'Montelukast', 'Ciprofloxacin', 'Doxycycline',
];

const DOSAGE_OPTIONS = ['250mg', '500mg', '650mg', '100mg', '200mg', '400mg', '5mg', '10mg', '20mg', '50mg'];

const FREQUENCY_OPTIONS = ['Once daily', 'Twice daily', 'Three times daily', 'As needed', 'Every 8 hours', 'Every 12 hours', 'Weekly'];

const DURATION_OPTIONS = ['3 days', '5 days', '7 days', '10 days', '14 days', '30 days', '60 days', '90 days', 'Ongoing'];

export default function AddMedicineScreen() {
  const insets = useSafeAreaInsets();
  const { addMedicine, doctors } = useHealth();
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  const [duration, setDuration] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [notes, setNotes] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showDosages, setShowDosages] = useState(false);
  const [showFrequency, setShowFrequency] = useState(false);
  const [showDuration, setShowDuration] = useState(false);

  const handleNameChange = (text) => {
    setName(text);
    if (text.length > 1) {
      const matches = COMMON_MEDICINES.filter(m =>
        m.toLowerCase().startsWith(text.toLowerCase())
      );
      setSuggestions(matches);
    } else {
      setSuggestions([]);
    }
  };

  const selectMedicine = (med) => {
    setName(med);
    setSuggestions([]);
    setShowDosages(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter a medicine name');
      return;
    }
    if (!dosage.trim()) {
      Alert.alert('Required', 'Please select or enter a dosage');
      return;
    }

    let endDate = null;
    if (duration && duration !== 'Ongoing') {
      const days = parseInt(duration);
      if (!isNaN(days)) {
        const end = new Date();
        end.setDate(end.getDate() + days);
        endDate = end.toISOString().split('T')[0];
      }
    }

    await addMedicine({
      name: name.trim(),
      dosage: dosage.trim(),
      frequency: frequency || 'Once daily',
      duration: duration || 'Ongoing',
      startDate: new Date().toISOString().split('T')[0],
      endDate,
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
        <Text style={styles.label}>Medicine Name</Text>
        <TextInput
          value={name}
          onChangeText={handleNameChange}
          placeholder="e.g. Paracetamol"
          placeholderTextColor={Colors.textTertiary}
          style={styles.input}
          autoFocus
        />
        {suggestions.length > 0 && (
          <View style={styles.suggestionsBox}>
            {suggestions.map(s => (
              <Pressable
                key={s}
                onPress={() => selectMedicine(s)}
                style={({ pressed }) => [styles.suggestion, { opacity: pressed ? 0.7 : 1 }]}
              >
                <Ionicons name="medkit-outline" size={16} color={Colors.primary} />
                <Text style={styles.suggestionText}>{s}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Dosage</Text>
        <TextInput
          value={dosage}
          onChangeText={setDosage}
          placeholder="e.g. 500mg"
          placeholderTextColor={Colors.textTertiary}
          style={styles.input}
        />
        <View style={styles.chipRow}>
          {DOSAGE_OPTIONS.slice(0, 6).map(d => (
            <Pressable
              key={d}
              onPress={() => {
                setDosage(d);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[styles.chip, dosage === d && styles.chipActive]}
            >
              <Text style={[styles.chipText, dosage === d && styles.chipTextActive]}>{d}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Frequency</Text>
        <View style={styles.chipRow}>
          {FREQUENCY_OPTIONS.map(f => (
            <Pressable
              key={f}
              onPress={() => {
                setFrequency(f);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[styles.chip, frequency === f && styles.chipActive]}
            >
              <Text style={[styles.chipText, frequency === f && styles.chipTextActive]}>{f}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Duration</Text>
        <View style={styles.chipRow}>
          {DURATION_OPTIONS.map(d => (
            <Pressable
              key={d}
              onPress={() => {
                setDuration(d);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[styles.chip, duration === d && styles.chipActive]}
            >
              <Text style={[styles.chipText, duration === d && styles.chipTextActive]}>{d}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {doctors.length > 0 && (
        <View style={styles.field}>
          <Text style={styles.label}>Linked Doctor (optional)</Text>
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
        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Take with food, before bed, etc."
          placeholderTextColor={Colors.textTertiary}
          style={[styles.input, styles.textArea]}
          multiline
          numberOfLines={3}
        />
      </View>

      <Pressable
        onPress={handleSave}
        style={({ pressed }) => [styles.saveBtn, { opacity: pressed ? 0.9 : 1 }]}
      >
        <Ionicons name="checkmark" size={22} color={Colors.textInverse} />
        <Text style={styles.saveBtnText}>Save Medicine</Text>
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
    minHeight: 80,
    textAlignVertical: 'top',
  },
  suggestionsBox: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    marginTop: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  suggestionText: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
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
