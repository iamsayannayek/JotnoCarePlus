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

function RecordCard({ record, onDelete }) {
  const icon = RECORD_ICONS[record.type] || 'folder-outline';
  const color = RECORD_COLORS[record.type] || Colors.primary;
  const date = new Date(record.date || record.createdAt);

  return (
    <Pressable
      onLongPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Alert.alert(
          'Delete Record',
          'Are you sure you want to delete this record?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: onDelete },
          ]
        );
      }}
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.95 : 1 }]}
    >
      <View style={[styles.cardIcon, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle}>{record.title}</Text>
        <Text style={styles.cardType}>{record.type}</Text>
        {record.notes ? (
          <Text style={styles.cardNotes} numberOfLines={2}>{record.notes}</Text>
        ) : null}
      </View>
      <Text style={styles.cardDate}>
        {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
      </Text>
    </Pressable>
  );
}

function SymptomCard({ symptom, onDelete }) {
  const date = new Date(symptom.createdAt);
  const severityColor = symptom.severity === 'Severe' ? Colors.danger
    : symptom.severity === 'Moderate' ? Colors.warning
    : Colors.success;

  return (
    <Pressable
      onLongPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Alert.alert(
          'Delete Symptom',
          'Delete this symptom log?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: onDelete },
          ]
        );
      }}
      style={({ pressed }) => [styles.symptomCard, { opacity: pressed ? 0.95 : 1 }]}
    >
      <View style={styles.symptomHeader}>
        <View style={styles.symptomLeft}>
          <View style={[styles.severityDot, { backgroundColor: severityColor }]} />
          <Text style={styles.symptomName}>{symptom.name}</Text>
        </View>
        <Text style={styles.symptomDate}>
          {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </Text>
      </View>
      {symptom.notes ? (
        <Text style={styles.symptomNotes} numberOfLines={2}>{symptom.notes}</Text>
      ) : null}
      <View style={[styles.severityBadge, { backgroundColor: severityColor + '15' }]}>
        <Text style={[styles.severityText, { color: severityColor }]}>{symptom.severity}</Text>
      </View>
    </Pressable>
  );
}

export default function RecordsScreen() {
  const insets = useSafeAreaInsets();
  const { records, symptoms, deleteRecord, deleteSymptom } = useHealth();
  const [tab, setTab] = useState('records');
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const sortedRecords = [...records].sort((a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt)
  );

  const sortedSymptoms = [...symptoms].sort((a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 + webTopInset }]}>
        <Text style={styles.title}>Health Records</Text>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push('/record/symptom-check');
            }}
            style={({ pressed }) => [styles.symptomBtn, { opacity: pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="fitness-outline" size={20} color={Colors.danger} />
          </Pressable>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push('/record/add');
            }}
            style={({ pressed }) => [styles.addBtn, { opacity: pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="add" size={24} color={Colors.textInverse} />
          </Pressable>
        </View>
      </View>

      <View style={styles.tabRow}>
        <Pressable
          onPress={() => setTab('records')}
          style={[styles.tabBtn, tab === 'records' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, tab === 'records' && styles.tabTextActive]}>
            Records ({records.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('symptoms')}
          style={[styles.tabBtn, tab === 'symptoms' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, tab === 'symptoms' && styles.tabTextActive]}>
            Symptoms ({symptoms.length})
          </Text>
        </Pressable>
      </View>

      {tab === 'records' ? (
        <FlatList
          data={sortedRecords}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <RecordCard record={item} onDelete={() => deleteRecord(item.id)} />
          )}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!!sortedRecords.length}
          ListEmptyComponent={() => (
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={48} color={Colors.textTertiary} />
              <Text style={styles.emptyText}>No records yet</Text>
              <Text style={styles.emptySubtext}>Start building your health history</Text>
            </View>
          )}
        />
      ) : (
        <FlatList
          data={sortedSymptoms}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <SymptomCard symptom={item} onDelete={() => deleteSymptom(item.id)} />
          )}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!!sortedSymptoms.length}
          ListEmptyComponent={() => (
            <View style={styles.emptyState}>
              <Ionicons name="fitness-outline" size={48} color={Colors.textTertiary} />
              <Text style={styles.emptyText}>No symptoms logged</Text>
              <Text style={styles.emptySubtext}>Track how you feel over time</Text>
            </View>
          )}
        />
      )}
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
  headerActions: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  symptomBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: Colors.borderLight,
  },
  tabBtnActive: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
  tabTextActive: {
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
    alignItems: 'flex-start',
    gap: 14,
    marginBottom: 12,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  cardType: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  cardNotes: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textTertiary,
    marginTop: 4,
  },
  cardDate: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: Colors.textTertiary,
  },
  symptomCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  symptomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  symptomLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  severityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  symptomName: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  symptomDate: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: Colors.textTertiary,
  },
  symptomNotes: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  severityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  severityText: {
    fontSize: 12,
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
