import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import * as Crypto from 'expo-crypto';
import {
  getMedicines, saveMedicines,
  getDoctors, saveDoctors,
  getRecords, saveRecords,
  getSymptoms, saveSymptoms,
  getProfile, saveProfile,
} from '../lib/storage';

const HealthContext = createContext(null);

export function HealthProvider({ children }) {
  const [medicines, setMedicines] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [records, setRecords] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [profile, setProfile] = useState({ name: '', age: '', blood: '' });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAllData();
  }, []);

  async function loadAllData() {
    setIsLoading(true);
    const [m, d, r, s, p] = await Promise.all([
      getMedicines(),
      getDoctors(),
      getRecords(),
      getSymptoms(),
      getProfile(),
    ]);
    setMedicines(m);
    setDoctors(d);
    setRecords(r);
    setSymptoms(s);
    setProfile(p);
    setIsLoading(false);
  }

  const addMedicine = useCallback(async (medicine) => {
    const newMed = { ...medicine, id: Crypto.randomUUID(), createdAt: new Date().toISOString(), takenDoses: [], skippedDoses: [] };
    const updated = [...medicines, newMed];
    setMedicines(updated);
    await saveMedicines(updated);
    return newMed;
  }, [medicines]);

  const updateMedicine = useCallback(async (id, updates) => {
    const updated = medicines.map(m => m.id === id ? { ...m, ...updates } : m);
    setMedicines(updated);
    await saveMedicines(updated);
  }, [medicines]);

  const deleteMedicine = useCallback(async (id) => {
    const updated = medicines.filter(m => m.id !== id);
    setMedicines(updated);
    await saveMedicines(updated);
  }, [medicines]);

  const markDose = useCallback(async (medicineId, date, status) => {
    const updated = medicines.map(m => {
      if (m.id !== medicineId) return m;
      const key = status === 'taken' ? 'takenDoses' : 'skippedDoses';
      const otherKey = status === 'taken' ? 'skippedDoses' : 'takenDoses';
      return {
        ...m,
        [key]: [...(m[key] || []), date],
        [otherKey]: (m[otherKey] || []).filter(d => d !== date),
      };
    });
    setMedicines(updated);
    await saveMedicines(updated);
  }, [medicines]);

  const addDoctor = useCallback(async (doctor) => {
    const newDoc = { ...doctor, id: Crypto.randomUUID(), createdAt: new Date().toISOString() };
    const updated = [...doctors, newDoc];
    setDoctors(updated);
    await saveDoctors(updated);
    return newDoc;
  }, [doctors]);

  const updateDoctor = useCallback(async (id, updates) => {
    const updated = doctors.map(d => d.id === id ? { ...d, ...updates } : d);
    setDoctors(updated);
    await saveDoctors(updated);
  }, [doctors]);

  const deleteDoctor = useCallback(async (id) => {
    const updated = doctors.filter(d => d.id !== id);
    setDoctors(updated);
    await saveDoctors(updated);
  }, [doctors]);

  const addRecord = useCallback(async (record) => {
    const newRec = { ...record, id: Crypto.randomUUID(), createdAt: new Date().toISOString() };
    const updated = [...records, newRec];
    setRecords(updated);
    await saveRecords(updated);
    return newRec;
  }, [records]);

  const deleteRecord = useCallback(async (id) => {
    const updated = records.filter(r => r.id !== id);
    setRecords(updated);
    await saveRecords(updated);
  }, [records]);

  const addSymptom = useCallback(async (symptom) => {
    const newSym = { ...symptom, id: Crypto.randomUUID(), createdAt: new Date().toISOString() };
    const updated = [...symptoms, newSym];
    setSymptoms(updated);
    await saveSymptoms(updated);
    return newSym;
  }, [symptoms]);

  const deleteSymptom = useCallback(async (id) => {
    const updated = symptoms.filter(s => s.id !== id);
    setSymptoms(updated);
    await saveSymptoms(updated);
  }, [symptoms]);

  const updateProfile = useCallback(async (updates) => {
    const updated = { ...profile, ...updates };
    setProfile(updated);
    await saveProfile(updated);
  }, [profile]);

  const value = useMemo(() => ({
    medicines, doctors, records, symptoms, profile, isLoading,
    addMedicine, updateMedicine, deleteMedicine, markDose,
    addDoctor, updateDoctor, deleteDoctor,
    addRecord, deleteRecord,
    addSymptom, deleteSymptom,
    updateProfile,
  }), [medicines, doctors, records, symptoms, profile, isLoading,
    addMedicine, updateMedicine, deleteMedicine, markDose,
    addDoctor, updateDoctor, deleteDoctor,
    addRecord, deleteRecord,
    addSymptom, deleteSymptom,
    updateProfile]);

  return (
    <HealthContext.Provider value={value}>
      {children}
    </HealthContext.Provider>
  );
}

export function useHealth() {
  const context = useContext(HealthContext);
  if (!context) {
    throw new Error('useHealth must be used within a HealthProvider');
  }
  return context;
}
