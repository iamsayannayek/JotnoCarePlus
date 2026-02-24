import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  MEDICINES: '@jotnocare_medicines',
  DOCTORS: '@jotnocare_doctors',
  RECORDS: '@jotnocare_records',
  SYMPTOMS: '@jotnocare_symptoms',
  PROFILE: '@jotnocare_profile',
};

async function getItem(key) {
  try {
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error('Storage getItem error:', e);
    return null;
  }
}

async function setItem(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage setItem error:', e);
  }
}

export async function getMedicines() {
  return (await getItem(KEYS.MEDICINES)) || [];
}

export async function saveMedicines(medicines) {
  await setItem(KEYS.MEDICINES, medicines);
}

export async function getDoctors() {
  return (await getItem(KEYS.DOCTORS)) || [];
}

export async function saveDoctors(doctors) {
  await setItem(KEYS.DOCTORS, doctors);
}

export async function getRecords() {
  return (await getItem(KEYS.RECORDS)) || [];
}

export async function saveRecords(records) {
  await setItem(KEYS.RECORDS, records);
}

export async function getSymptoms() {
  return (await getItem(KEYS.SYMPTOMS)) || [];
}

export async function saveSymptoms(symptoms) {
  await setItem(KEYS.SYMPTOMS, symptoms);
}

export async function getProfile() {
  return (await getItem(KEYS.PROFILE)) || { name: '', age: '', blood: '' };
}

export async function saveProfile(profile) {
  await setItem(KEYS.PROFILE, profile);
}
