import React from "react";
import {
  StyleSheet, Text, View, ScrollView, Pressable, Platform, FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useHealth } from "../../contexts/HealthContext";
import Colors from "../../constants/colors";

function QuickAction({ icon, iconFamily, label, color, bgColor, onPress }) {
  const IconComponent = iconFamily === 'mci' ? MaterialCommunityIcons : Ionicons;
  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => [styles.quickAction, { opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={[styles.quickActionIcon, { backgroundColor: bgColor }]}>
        <IconComponent name={icon} size={22} color={color} />
      </View>
      <Text style={styles.quickActionLabel}>{label}</Text>
    </Pressable>
  );
}

function StatCard({ value, label, icon, color }) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIconWrap, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function MedicineReminder({ medicine, onTake, onSkip }) {
  const today = new Date().toISOString().split('T')[0];
  const isTaken = (medicine.takenDoses || []).includes(today);
  const isSkipped = (medicine.skippedDoses || []).includes(today);

  return (
    <View style={styles.reminderCard}>
      <View style={styles.reminderLeft}>
        <View style={[styles.reminderDot, {
          backgroundColor: isTaken ? Colors.success : isSkipped ? Colors.warning : Colors.primary
        }]} />
        <View style={styles.reminderInfo}>
          <Text style={styles.reminderName}>{medicine.name}</Text>
          <Text style={styles.reminderDose}>{medicine.dosage} - {medicine.frequency}</Text>
        </View>
      </View>
      {!isTaken && !isSkipped ? (
        <View style={styles.reminderActions}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              onTake();
            }}
            style={[styles.reminderBtn, styles.takeBtn]}
          >
            <Ionicons name="checkmark" size={18} color={Colors.textInverse} />
          </Pressable>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onSkip();
            }}
            style={[styles.reminderBtn, styles.skipBtn]}
          >
            <Ionicons name="close" size={18} color={Colors.warning} />
          </Pressable>
        </View>
      ) : (
        <View style={[styles.statusBadge, {
          backgroundColor: isTaken ? Colors.successLight : Colors.warningLight
        }]}>
          <Text style={[styles.statusText, {
            color: isTaken ? Colors.success : Colors.warning
          }]}>
            {isTaken ? 'Taken' : 'Skipped'}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { medicines, doctors, records, symptoms, markDose, profile } = useHealth();
  const today = new Date().toISOString().split('T')[0];

  const activeMedicines = medicines.filter(m => {
    if (m.endDate && new Date(m.endDate) < new Date()) return false;
    return true;
  });

  const takenToday = activeMedicines.filter(m => (m.takenDoses || []).includes(today)).length;
  const missedToday = activeMedicines.filter(m => {
    const taken = (m.takenDoses || []).includes(today);
    const skipped = (m.skippedDoses || []).includes(today);
    return !taken && !skipped;
  }).length;

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, {
        paddingTop: insets.top + 16 + webTopInset,
        paddingBottom: insets.bottom + 100,
      }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            {getGreeting()}{profile.name ? ', ' + profile.name : ''}
          </Text>
          <Text style={styles.dateText}>{formatDate(new Date())}</Text>
        </View>
        <Pressable
          onPress={() => router.push('/record/symptom-check')}
          style={({ pressed }) => [styles.sosBtn, { opacity: pressed ? 0.8 : 1 }]}
        >
          <Ionicons name="pulse" size={20} color={Colors.textInverse} />
        </Pressable>
      </View>

      <View style={styles.statsRow}>
        <StatCard value={activeMedicines.length} label="Active Meds" icon="medkit" color={Colors.primary} />
        <StatCard value={takenToday} label="Taken Today" icon="checkmark-circle" color={Colors.success} />
        <StatCard value={missedToday} label="Pending" icon="time" color={Colors.warning} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <QuickAction
            icon="medkit-outline"
            label="Add Medicine"
            color={Colors.primary}
            bgColor={Colors.primaryFaded}
            onPress={() => router.push('/medicine/add')}
          />
          <QuickAction
            icon="person-add-outline"
            label="Add Doctor"
            color={Colors.info}
            bgColor={Colors.infoLight}
            onPress={() => router.push('/doctor/add')}
          />
          <QuickAction
            icon="document-text-outline"
            label="Add Record"
            color={Colors.accent}
            bgColor={Colors.accentLight}
            onPress={() => router.push('/record/add')}
          />
          <QuickAction
            icon="fitness-outline"
            label="Symptoms"
            color={Colors.danger}
            bgColor={Colors.dangerLight}
            onPress={() => router.push('/record/symptom-check')}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today's Medicines</Text>
        {activeMedicines.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="medkit-outline" size={40} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>No active medicines</Text>
            <Text style={styles.emptySubtext}>Add your first medicine to start tracking</Text>
          </View>
        ) : (
          activeMedicines.map(medicine => (
            <MedicineReminder
              key={medicine.id}
              medicine={medicine}
              onTake={() => markDose(medicine.id, today, 'taken')}
              onSkip={() => markDose(medicine.id, today, 'skipped')}
            />
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Health Summary</Text>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Ionicons name="people-outline" size={20} color={Colors.info} />
              <Text style={styles.summaryValue}>{doctors.length}</Text>
              <Text style={styles.summaryLabel}>Doctors</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Ionicons name="document-text-outline" size={20} color={Colors.accent} />
              <Text style={styles.summaryValue}>{records.length}</Text>
              <Text style={styles.summaryLabel}>Records</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Ionicons name="fitness-outline" size={20} color={Colors.danger} />
              <Text style={styles.summaryValue}>{symptoms.length}</Text>
              <Text style={styles.summaryLabel}>Symptoms</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function formatDate(date) {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    marginBottom: 4,
  },
  dateText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  sosBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
    marginBottom: 14,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickAction: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
    flexShrink: 1,
  },
  reminderCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  reminderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  reminderDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  reminderInfo: {
    flex: 1,
  },
  reminderName: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  reminderDose: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  reminderActions: {
    flexDirection: 'row',
    gap: 8,
  },
  reminderBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  takeBtn: {
    backgroundColor: Colors.success,
  },
  skipBtn: {
    backgroundColor: Colors.warningLight,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    gap: 8,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textSecondary,
  },
  emptySubtext: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textTertiary,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  summaryValue: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  summaryLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.border,
  },
});
