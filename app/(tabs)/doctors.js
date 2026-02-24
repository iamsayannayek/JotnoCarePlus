import React from "react";
import {
  StyleSheet, Text, View, FlatList, Pressable, Platform, Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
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

function DoctorCard({ doctor, onPress, onDelete }) {
  const color = SPECIALIZATION_COLORS[doctor.specialization] || Colors.primary;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Alert.alert(
          'Delete Doctor',
          'Are you sure you want to delete Dr. ' + doctor.name + '?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: onDelete },
          ]
        );
      }}
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.9 : 1 }]}
    >
      <View style={[styles.avatar, { backgroundColor: color + '20' }]}>
        <Text style={[styles.avatarText, { color }]}>
          {doctor.name.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={styles.cardInfo}>
        <Text style={styles.cardName}>Dr. {doctor.name}</Text>
        <Text style={styles.cardSpec}>{doctor.specialization || 'General'}</Text>
        {doctor.hospital ? (
          <View style={styles.hospitalRow}>
            <Ionicons name="business-outline" size={12} color={Colors.textTertiary} />
            <Text style={styles.cardHospital}>{doctor.hospital}</Text>
          </View>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
    </Pressable>
  );
}

export default function DoctorsScreen() {
  const insets = useSafeAreaInsets();
  const { doctors, deleteDoctor } = useHealth();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 + webTopInset }]}>
        <Text style={styles.title}>Doctors</Text>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push('/doctor/add');
          }}
          style={({ pressed }) => [styles.addBtn, { opacity: pressed ? 0.8 : 1 }]}
        >
          <Ionicons name="add" size={24} color={Colors.textInverse} />
        </Pressable>
      </View>

      <FlatList
        data={doctors}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <DoctorCard
            doctor={item}
            onPress={() => router.push({ pathname: '/doctor/[id]', params: { id: item.id } })}
            onDelete={() => deleteDoctor(item.id)}
          />
        )}
        contentContainerStyle={[styles.list, {
          paddingBottom: insets.bottom + 100,
        }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!doctors.length}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>No doctors yet</Text>
            <Text style={styles.emptySubtext}>Tap + to add your first doctor</Text>
          </View>
        )}
      />
    </View>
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
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  cardSpec: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  hospitalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  cardHospital: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textTertiary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 10,
  },
  emptyText: {
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textSecondary,
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.textTertiary,
  },
});
