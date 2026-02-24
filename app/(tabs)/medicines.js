import React, { useState } from "react";
import {
  StyleSheet, Text, View, FlatList, Pressable, Platform, Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useHealth } from "../../contexts/HealthContext";
import Colors from "../../constants/colors";

function MedicineCard({ medicine, onPress, onDelete }) {
  const today = new Date().toISOString().split('T')[0];
  const isTaken = (medicine.takenDoses || []).includes(today);
  const isActive = !medicine.endDate || new Date(medicine.endDate) >= new Date();

  return (
    <Pressable
      onPress={onPress}
      onLongPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Alert.alert(
          'Delete Medicine',
          'Are you sure you want to delete ' + medicine.name + '?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: onDelete },
          ]
        );
      }}
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.9 : 1 }]}
    >
      <View style={styles.cardLeft}>
        <View style={[styles.cardIcon, {
          backgroundColor: isActive ? Colors.primaryFaded : Colors.borderLight,
        }]}>
          <Ionicons
            name="medkit"
            size={22}
            color={isActive ? Colors.primary : Colors.textTertiary}
          />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{medicine.name}</Text>
          <Text style={styles.cardDose}>{medicine.dosage}</Text>
          <Text style={styles.cardFreq}>{medicine.frequency}</Text>
        </View>
      </View>
      <View style={styles.cardRight}>
        {isActive ? (
          <View style={[styles.badge, {
            backgroundColor: isTaken ? Colors.successLight : Colors.warningLight,
          }]}>
            <Text style={[styles.badgeText, {
              color: isTaken ? Colors.success : Colors.warning,
            }]}>
              {isTaken ? 'Taken' : 'Pending'}
            </Text>
          </View>
        ) : (
          <View style={[styles.badge, { backgroundColor: Colors.borderLight }]}>
            <Text style={[styles.badgeText, { color: Colors.textTertiary }]}>Completed</Text>
          </View>
        )}
        <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
      </View>
    </Pressable>
  );
}

export default function MedicinesScreen() {
  const insets = useSafeAreaInsets();
  const { medicines, deleteMedicine } = useHealth();
  const [filter, setFilter] = useState('all');
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const today = new Date().toISOString().split('T')[0];

  const filtered = medicines.filter(m => {
    if (filter === 'active') return !m.endDate || new Date(m.endDate) >= new Date();
    if (filter === 'completed') return m.endDate && new Date(m.endDate) < new Date();
    return true;
  });

  const filterOptions = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'completed', label: 'Completed' },
  ];

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 + webTopInset }]}>
        <Text style={styles.title}>Medicines</Text>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push('/medicine/add');
          }}
          style={({ pressed }) => [styles.addBtn, { opacity: pressed ? 0.8 : 1 }]}
        >
          <Ionicons name="add" size={24} color={Colors.textInverse} />
        </Pressable>
      </View>

      <View style={styles.filterRow}>
        {filterOptions.map(opt => (
          <Pressable
            key={opt.key}
            onPress={() => setFilter(opt.key)}
            style={[styles.filterBtn, filter === opt.key && styles.filterBtnActive]}
          >
            <Text style={[styles.filterText, filter === opt.key && styles.filterTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <MedicineCard
            medicine={item}
            onPress={() => router.push({ pathname: '/medicine/[id]', params: { id: item.id } })}
            onDelete={() => deleteMedicine(item.id)}
          />
        )}
        contentContainerStyle={[styles.list, {
          paddingBottom: insets.bottom + 100,
        }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filtered.length}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Ionicons name="medkit-outline" size={48} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>No medicines yet</Text>
            <Text style={styles.emptySubtext}>Tap + to add your first medicine</Text>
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
    paddingBottom: 12,
    backgroundColor: Colors.surface,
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
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  filterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.borderLight,
  },
  filterBtnActive: {
    backgroundColor: Colors.primary,
  },
  filterText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.textInverse,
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
    justifyContent: 'space-between',
    marginBottom: 12,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 14,
  },
  cardIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  cardDose: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  cardFreq: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textTertiary,
    marginTop: 1,
  },
  cardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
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
