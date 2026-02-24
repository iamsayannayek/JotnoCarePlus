import React, { useState } from "react";
import {
  StyleSheet, Text, View, Pressable, Platform, TextInput, Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useHealth } from "../../contexts/HealthContext";
import Colors from "../../constants/colors";
import { KeyboardAwareScrollViewCompat } from "../../components/KeyboardAwareScrollViewCompat";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, medicines, doctors, records, symptoms } = useHealth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name || '');
  const [age, setAge] = useState(profile.age || '');
  const [blood, setBlood] = useState(profile.blood || '');
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const handleSave = async () => {
    await updateProfile({ name, age, blood });
    setEditing(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const activeMeds = medicines.filter(m => !m.endDate || new Date(m.endDate) >= new Date()).length;

  const takenTotal = medicines.reduce((sum, m) => sum + (m.takenDoses || []).length, 0);
  const totalDoses = medicines.reduce((sum, m) =>
    sum + (m.takenDoses || []).length + (m.skippedDoses || []).length, 0);
  const adherence = totalDoses > 0 ? Math.round((takenTotal / totalDoses) * 100) : 0;

  const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  return (
    <KeyboardAwareScrollViewCompat
      style={styles.container}
      contentContainerStyle={{
        paddingTop: insets.top + 16 + webTopInset,
        paddingBottom: insets.bottom + 100,
        paddingHorizontal: 20,
      }}
      bottomOffset={20}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <Pressable
          onPress={() => {
            if (editing) {
              handleSave();
            } else {
              setName(profile.name || '');
              setAge(profile.age || '');
              setBlood(profile.blood || '');
              setEditing(true);
            }
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
          style={({ pressed }) => [styles.editBtn, { opacity: pressed ? 0.8 : 1 }]}
        >
          <Ionicons
            name={editing ? "checkmark" : "create-outline"}
            size={22}
            color={editing ? Colors.success : Colors.primary}
          />
        </Pressable>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarLargeText}>
            {(profile.name || 'U').charAt(0).toUpperCase()}
          </Text>
        </View>
        {editing ? (
          <View style={styles.editFields}>
            <View style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>Name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={Colors.textTertiary}
                style={styles.input}
              />
            </View>
            <View style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>Age</Text>
              <TextInput
                value={age}
                onChangeText={setAge}
                placeholder="Age"
                placeholderTextColor={Colors.textTertiary}
                keyboardType="number-pad"
                style={styles.input}
              />
            </View>
            <View style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>Blood Type</Text>
              <View style={styles.bloodGrid}>
                {BLOOD_TYPES.map(bt => (
                  <Pressable
                    key={bt}
                    onPress={() => setBlood(bt)}
                    style={[styles.bloodBtn, blood === bt && styles.bloodBtnActive]}
                  >
                    <Text style={[styles.bloodBtnText, blood === bt && styles.bloodBtnTextActive]}>
                      {bt}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>
              {profile.name || 'Set your name'}
            </Text>
            <View style={styles.profileMeta}>
              {profile.age ? (
                <View style={styles.metaItem}>
                  <Ionicons name="calendar-outline" size={14} color={Colors.textSecondary} />
                  <Text style={styles.metaText}>{profile.age} years</Text>
                </View>
              ) : null}
              {profile.blood ? (
                <View style={styles.metaItem}>
                  <Ionicons name="water-outline" size={14} color={Colors.danger} />
                  <Text style={styles.metaText}>{profile.blood}</Text>
                </View>
              ) : null}
            </View>
          </View>
        )}
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: Colors.primaryFaded }]}>
            <Ionicons name="medkit" size={20} color={Colors.primary} />
          </View>
          <Text style={styles.statValue}>{activeMeds}</Text>
          <Text style={styles.statLabel}>Active Medicines</Text>
        </View>
        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: Colors.infoLight }]}>
            <Ionicons name="people" size={20} color={Colors.info} />
          </View>
          <Text style={styles.statValue}>{doctors.length}</Text>
          <Text style={styles.statLabel}>Doctors</Text>
        </View>
        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: Colors.accentLight }]}>
            <Ionicons name="document-text" size={20} color={Colors.accent} />
          </View>
          <Text style={styles.statValue}>{records.length}</Text>
          <Text style={styles.statLabel}>Records</Text>
        </View>
        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: Colors.successLight }]}>
            <Ionicons name="trending-up" size={20} color={Colors.success} />
          </View>
          <Text style={styles.statValue}>{adherence}%</Text>
          <Text style={styles.statLabel}>Adherence</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Health Insights</Text>

        <View style={styles.insightCard}>
          <Ionicons name="shield-checkmark-outline" size={24} color={Colors.success} />
          <View style={styles.insightInfo}>
            <Text style={styles.insightTitle}>Medication Adherence</Text>
            <Text style={styles.insightDesc}>
              {adherence >= 80
                ? 'Great job! You are maintaining good adherence.'
                : adherence >= 50
                ? 'Moderate adherence. Try to be more consistent.'
                : totalDoses > 0
                ? 'Low adherence. Set up reminders to improve.'
                : 'Start tracking your medicines to see insights.'}
            </Text>
          </View>
        </View>

        <View style={styles.insightCard}>
          <Ionicons name="analytics-outline" size={24} color={Colors.info} />
          <View style={styles.insightInfo}>
            <Text style={styles.insightTitle}>Health Overview</Text>
            <Text style={styles.insightDesc}>
              {symptoms.length} symptoms logged, {records.length} medical records stored
            </Text>
          </View>
        </View>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  editBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 3,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primaryFaded,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatarLargeText: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
    color: Colors.primary,
  },
  profileInfo: {
    alignItems: 'center',
    gap: 8,
  },
  profileName: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  profileMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
  editFields: {
    width: '100%',
    gap: 16,
  },
  fieldRow: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textSecondary,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bloodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bloodBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bloodBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  bloodBtnText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textSecondary,
  },
  bloodBtnTextActive: {
    color: Colors.textInverse,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 28,
  },
  statItem: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
    marginBottom: 14,
  },
  insightCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    marginBottom: 12,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  insightInfo: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
    marginBottom: 4,
  },
  insightDesc: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    lineHeight: 18,
  },
});
