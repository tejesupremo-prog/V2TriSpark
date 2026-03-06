// src/services/firebase/firestore.ts
// Firestore helpers using the React Native Firebase SDK.
// persistentLocalCache is configured via firebase.json / native module settings.
import firestore from '@react-native-firebase/firestore';
import { Trip, UserProfile, SparkRating } from '@shared/types';

// ─── Collection references ────────────────────────────────────────────────────
const TRIPS = 'trips';
const USERS = 'users';
const RATINGS = 'ratings';

// ─── Trip CRUD ────────────────────────────────────────────────────────────────
export async function saveTrip(trip: Trip): Promise<void> {
  await firestore().collection(TRIPS).doc(trip.id).set(trip);
}

export async function fetchTrip(tripId: string): Promise<Trip | null> {
  const snap = await firestore().collection(TRIPS).doc(tripId).get();
  return snap.exists ? (snap.data() as Trip) : null;
}

export async function fetchUserTrips(userId: string): Promise<Trip[]> {
  const snap = await firestore()
    .collection(TRIPS)
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .get();
  return snap.docs.map((d) => d.data() as Trip);
}

export async function updateTrip(
  tripId: string,
  updates: Partial<Trip>,
): Promise<void> {
  await firestore()
    .collection(TRIPS)
    .doc(tripId)
    .update({ ...updates, updatedAt: new Date().toISOString() });
}

export async function deleteTrip(tripId: string): Promise<void> {
  await firestore().collection(TRIPS).doc(tripId).delete();
}

// ─── User Profile ─────────────────────────────────────────────────────────────
export async function saveUserProfile(profile: UserProfile): Promise<void> {
  await firestore().collection(USERS).doc(profile.uid).set(profile);
}

export async function fetchUserProfile(
  uid: string,
): Promise<UserProfile | null> {
  const snap = await firestore().collection(USERS).doc(uid).get();
  return snap.exists ? (snap.data() as UserProfile) : null;
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<UserProfile>,
): Promise<void> {
  await firestore().collection(USERS).doc(uid).update(updates);
}

// ─── Sparks Ratings ───────────────────────────────────────────────────────────
export async function saveRating(rating: SparkRating): Promise<void> {
  await firestore().collection(RATINGS).doc(rating.id).set(rating);
}

export async function fetchTripRatings(tripId: string): Promise<SparkRating[]> {
  const snap = await firestore()
    .collection(RATINGS)
    .where('tripId', '==', tripId)
    .get();
  return snap.docs.map((d) => d.data() as SparkRating);
}

export async function fetchActivityRatings(
  activityId: string,
): Promise<SparkRating[]> {
  const snap = await firestore()
    .collection(RATINGS)
    .where('activityId', '==', activityId)
    .get();
  return snap.docs.map((d) => d.data() as SparkRating);
}
