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

const SPECIALIZATIONS = [
  'General', 'Cardiologist', 'Dermatologist', 'Neurologist',
  'Orthopedic', 'Pediatrician', 'Psychiatrist', 'ENT',
  'Ophthalmologist', 'Gynecologist', 'Urologist', 'Oncologist',
  'Endocrinologist', 'Pulmonologist', 'Other',
];

export default function AddDoctorScreen() {
  const insets = useSafeAreaInsets();
  const { addDoctor } = useHealth();
  const [name, setName] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [hospital, setHospital] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter the doctor\'s name');
      return;
    }

    await addDoctor({
      name: name.trim(),
      specialization: specialization || 'General',
      phone: phone.trim(),
      email: email.trim(),
      hospital: hospital.trim(),
      address: address.trim(),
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
        <Text style={styles.label}>Doctor Name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. John Smith"
          placeholderTextColor={Colors.textTertiary}
          style={styles.input}
          autoFocus
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Specialization</Text>
        <View style={styles.chipRow}>
          {SPECIALIZATIONS.map(s => (
            <Pressable
              key={s}
              onPress={() => {
                setSpecialization(s);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[styles.chip, specialization === s && styles.chipActive]}
            >
              <Text style={[styles.chipText, specialization === s && styles.chipTextActive]}>{s}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          placeholder="Phone number"
          placeholderTextColor={Colors.textTertiary}
          keyboardType="phone-pad"
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email address"
          placeholderTextColor={Colors.textTertiary}
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Hospital / Clinic</Text>
        <TextInput
          value={hospital}
          onChangeText={setHospital}
          placeholder="Hospital or clinic name"
          placeholderTextColor={Colors.textTertiary}
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Address</Text>
        <TextInput
          value={address}
          onChangeText={setAddress}
          placeholder="Clinic address"
          placeholderTextColor={Colors.textTertiary}
          style={[styles.input, styles.textArea]}
          multiline
          numberOfLines={2}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Any additional notes"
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
        <Text style={styles.saveBtnText}>Save Doctor</Text>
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
    minHeight: 70,
    textAlignVertical: 'top',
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
