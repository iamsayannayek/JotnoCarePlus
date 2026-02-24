import React from "react";
import {
  StyleSheet, Text, View, ScrollView, Pressable, Alert, Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useHealth } from "../../contexts/HealthContext";
import Colors from "../../constants/colors";

export default function MedicineDetailScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { medicines, doctors, markDose, deleteMedicine } = useHealth();
  const medicine = medicines.find(m => m.id === id);

  if (!medicine) {
    return (
      <View style={styles.notFound}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.textTertiary} />
        <Text style={styles.notFoundText}>Medicine not found</Text>
      </View>
    );
  }

  const today = new Date().toISOString().split('T')[0];
  const isTaken = (medicine.takenDoses || []).includes(today);
  const isSkipped = (medicine.skippedDoses || []).includes(today);
  const isActive = !medicine.endDate || new Date(medicine.endDate) >= new Date();
  const linkedDoctor = medicine.doctorId ? doctors.find(d => d.id === medicine.doctorId) : null;

  const totalTaken = (medicine.takenDoses || []).length;
  const totalSkipped = (medicine.skippedDoses || []).length;
  const totalDoses = totalTaken + totalSkipped;
  const adherence = totalDoses > 0 ? Math.round((totalTaken / totalDoses) * 100) : 0;

  const handleDelete = () => {
    Alert.alert(
      'Delete Medicine',
      'Are you sure you want to delete ' + medicine.name + '?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteMedicine(id);
            router.back();
          }
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroCard}>
        <View style={[styles.heroIcon, {
          backgroundColor: isActive ? Colors.primaryFaded : Colors.borderLight,
        }]}>
          <Ionicons name="medkit" size={32} color={isActive ? Colors.primary : Colors.textTertiary} />
        </View>
        <Text style={styles.heroName}>{medicine.name}</Text>
        <Text style={styles.heroDosage}>{medicine.dosage}</Text>
        <View style={[styles.statusBadge, {
          backgroundColor: isActive ? Colors.successLight : Colors.borderLight,
        }]}>
          <Text style={[styles.statusText, {
            color: isActive ? Colors.success : Colors.textTertiary,
          }]}>
            {isActive ? 'Active' : 'Completed'}
          </Text>
        </View>
      </View>

      {isActive && !isTaken && !isSkipped && (
        <View style={styles.actionRow}>
          <Pressable
            onPress={() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              markDose(id, today, 'taken');
            }}
            style={({ pressed }) => [styles.actionBtn, styles.takeActionBtn, { opacity: pressed ? 0.9 : 1 }]}
          >
            <Ionicons name="checkmark-circle" size={22} color={Colors.textInverse} />
            <Text style={styles.actionBtnText}>Mark Taken</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              markDose(id, today, 'skipped');
            }}
            style={({ pressed }) => [styles.actionBtn, styles.skipActionBtn, { opacity: pressed ? 0.9 : 1 }]}
          >
            <Ionicons name="close-circle" size={22} color={Colors.warning} />
            <Text style={[styles.actionBtnText, { color: Colors.warning }]}>Skip</Text>
          </Pressable>
        </View>
      )}

      {(isTaken || isSkipped) && (
        <View style={[styles.todayStatus, {
          backgroundColor: isTaken ? Colors.successLight : Colors.warningLight,
        }]}>
          <Ionicons
            name={isTaken ? "checkmark-circle" : "time"}
            size={20}
            color={isTaken ? Colors.success : Colors.warning}
          />
          <Text style={[styles.todayStatusText, {
            color: isTaken ? Colors.success : Colors.warning,
          }]}>
            {isTaken ? 'Taken today' : 'Skipped today'}
          </Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Details</Text>
        <View style={styles.detailCard}>
          <DetailRow icon="time-outline" label="Frequency" value={medicine.frequency} />
          <DetailRow icon="calendar-outline" label="Duration" value={medicine.duration} />
          <DetailRow icon="play-outline" label="Start Date" value={medicine.startDate} />
          {medicine.endDate && (
            <DetailRow icon="stop-outline" label="End Date" value={medicine.endDate} />
          )}
          {linkedDoctor && (
            <DetailRow icon="person-outline" label="Doctor" value={'Dr. ' + linkedDoctor.name} />
          )}
          {medicine.notes ? (
            <DetailRow icon="document-text-outline" label="Notes" value={medicine.notes} />
          ) : null}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Adherence Stats</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.success }]}>{totalTaken}</Text>
            <Text style={styles.statLabel}>Taken</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.warning }]}>{totalSkipped}</Text>
            <Text style={styles.statLabel}>Skipped</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.primary }]}>{adherence}%</Text>
            <Text style={styles.statLabel}>Adherence</Text>
          </View>
        </View>
      </View>

      <Pressable
        onPress={handleDelete}
        style={({ pressed }) => [styles.deleteBtn, { opacity: pressed ? 0.8 : 1 }]}
      >
        <Ionicons name="trash-outline" size={20} color={Colors.danger} />
        <Text style={styles.deleteBtnText}>Delete Medicine</Text>
      </Pressable>
    </ScrollView>
  );
}

function DetailRow({ icon, label, value }) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailLeft}>
        <Ionicons name={icon} size={18} color={Colors.textSecondary} />
        <Text style={styles.detailLabel}>{label}</Text>
      </View>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: Colors.background,
  },
  notFoundText: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
  heroCard: {
    backgroundColor: Colors.surface,
    margin: 20,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 3,
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heroName: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    marginBottom: 4,
  },
  heroDosage: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  takeActionBtn: {
    backgroundColor: Colors.success,
  },
  skipActionBtn: {
    backgroundColor: Colors.warningLight,
  },
  actionBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textInverse,
  },
  todayStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  todayStatusText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
    marginBottom: 12,
  },
  detailCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  detailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  detailLabel: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
  detailValue: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
    maxWidth: '50%',
    textAlign: 'right',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 4,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  statValue: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 20,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: Colors.dangerLight,
  },
  deleteBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.danger,
  },
});
