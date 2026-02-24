import React from "react";
import {
  StyleSheet, Text, View, ScrollView, Pressable, Alert, Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useHealth } from "../../contexts/HealthContext";
import Colors from "../../constants/colors";

const SPECIALIZATION_COLORS = {
  'General': Colors.primary,
  'Cardiologist': Colors.danger,
  'Dermatologist': Colors.accent,
  'Neurologist': Colors.info,
  'Orthopedic': Colors.success,
  'Pediatrician': Colors.primaryLight,
  'Psychiatrist': '#8B5CF6',
  'ENT': '#EC4899',
  'Ophthalmologist': '#06B6D4',
  'Other': Colors.textSecondary,
};

export default function DoctorDetailScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { doctors, medicines, deleteDoctor } = useHealth();
  const doctor = doctors.find(d => d.id === id);

  if (!doctor) {
    return (
      <View style={styles.notFound}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.textTertiary} />
        <Text style={styles.notFoundText}>Doctor not found</Text>
      </View>
    );
  }

  const color = SPECIALIZATION_COLORS[doctor.specialization] || Colors.primary;
  const linkedMedicines = medicines.filter(m => m.doctorId === id);

  const handleDelete = () => {
    Alert.alert(
      'Delete Doctor',
      'Are you sure you want to delete Dr. ' + doctor.name + '?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteDoctor(id);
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
        <View style={[styles.avatar, { backgroundColor: color + '20' }]}>
          <Text style={[styles.avatarText, { color }]}>
            {doctor.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.heroName}>Dr. {doctor.name}</Text>
        <View style={[styles.specBadge, { backgroundColor: color + '15' }]}>
          <Text style={[styles.specText, { color }]}>{doctor.specialization || 'General'}</Text>
        </View>
      </View>

      {(doctor.phone || doctor.email) && (
        <View style={styles.contactRow}>
          {doctor.phone ? (
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                Linking.openURL('tel:' + doctor.phone);
              }}
              style={({ pressed }) => [styles.contactBtn, { opacity: pressed ? 0.8 : 1 }]}
            >
              <Ionicons name="call" size={20} color={Colors.success} />
              <Text style={styles.contactBtnText}>Call</Text>
            </Pressable>
          ) : null}
          {doctor.email ? (
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                Linking.openURL('mailto:' + doctor.email);
              }}
              style={({ pressed }) => [styles.contactBtn, { opacity: pressed ? 0.8 : 1 }]}
            >
              <Ionicons name="mail" size={20} color={Colors.info} />
              <Text style={styles.contactBtnText}>Email</Text>
            </Pressable>
          ) : null}
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Details</Text>
        <View style={styles.detailCard}>
          {doctor.hospital ? (
            <DetailRow icon="business-outline" label="Hospital" value={doctor.hospital} />
          ) : null}
          {doctor.address ? (
            <DetailRow icon="location-outline" label="Address" value={doctor.address} />
          ) : null}
          {doctor.phone ? (
            <DetailRow icon="call-outline" label="Phone" value={doctor.phone} />
          ) : null}
          {doctor.email ? (
            <DetailRow icon="mail-outline" label="Email" value={doctor.email} />
          ) : null}
          {doctor.notes ? (
            <DetailRow icon="document-text-outline" label="Notes" value={doctor.notes} />
          ) : null}
          <DetailRow
            icon="calendar-outline"
            label="Added"
            value={new Date(doctor.createdAt).toLocaleDateString('en-US', {
              year: 'numeric', month: 'long', day: 'numeric',
            })}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Linked Medicines ({linkedMedicines.length})
        </Text>
        {linkedMedicines.length === 0 ? (
          <View style={styles.emptyLinked}>
            <Ionicons name="medkit-outline" size={32} color={Colors.textTertiary} />
            <Text style={styles.emptyLinkedText}>No medicines linked</Text>
          </View>
        ) : (
          linkedMedicines.map(med => (
            <Pressable
              key={med.id}
              onPress={() => router.push({ pathname: '/medicine/[id]', params: { id: med.id } })}
              style={({ pressed }) => [styles.linkedCard, { opacity: pressed ? 0.9 : 1 }]}
            >
              <Ionicons name="medkit" size={18} color={Colors.primary} />
              <View style={styles.linkedInfo}>
                <Text style={styles.linkedName}>{med.name}</Text>
                <Text style={styles.linkedDose}>{med.dosage} - {med.frequency}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
            </Pressable>
          ))
        )}
      </View>

      <Pressable
        onPress={handleDelete}
        style={({ pressed }) => [styles.deleteBtn, { opacity: pressed ? 0.8 : 1 }]}
      >
        <Ionicons name="trash-outline" size={20} color={Colors.danger} />
        <Text style={styles.deleteBtnText}>Delete Doctor</Text>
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
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
  },
  heroName: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    marginBottom: 8,
  },
  specBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  specText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  contactRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  contactBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  contactBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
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
  emptyLinked: {
    alignItems: 'center',
    paddingVertical: 24,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    gap: 8,
  },
  emptyLinkedText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.textTertiary,
  },
  linkedCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  linkedInfo: {
    flex: 1,
  },
  linkedName: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  linkedDose: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginTop: 2,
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
