// src/services/firebase/config.ts
// Firebase configuration — values are injected via environment variables at
// build time (Expo Constants / EAS Secrets). DO NOT hard-code credentials here.
import Constants from 'expo-constants';

const {
  FIREBASE_API_KEY,
  FIREBASE_AUTH_DOMAIN,
  FIREBASE_PROJECT_ID,
  FIREBASE_STORAGE_BUCKET,
  FIREBASE_MESSAGING_SENDER_ID,
  FIREBASE_APP_ID,
} = (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>;

export const firebaseConfig = {
  apiKey: FIREBASE_API_KEY ?? '',
  authDomain: FIREBASE_AUTH_DOMAIN ?? '',
  projectId: FIREBASE_PROJECT_ID ?? '',
  storageBucket: FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: FIREBASE_APP_ID ?? '',
};
