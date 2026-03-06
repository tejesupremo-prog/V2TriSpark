// src/shared/types/index.ts
// Core TripSpark V2 Type Definitions

export interface SpecialCircumstances {
  autism: boolean;
  adhd: boolean;
  sensory: boolean;
  wheelchair: boolean;
  stroller: boolean;
  allergies: { enabled: boolean; details: string };
}

export interface TripStart {
  startDate: string;      // ISO 8601 date string (YYYY-MM-DD)
  startTime: string;      // 24-hour format (HH:MM)
  startLocation: string;  // Human-readable address
  startLat: number;
  startLng: number;
  totalDays: number;      // 1–14 days
}

export interface ScheduleItem {
  id: string;             // UUID for drag-reorder
  dayNumber: number;
  time: string;           // 24-hour format (HH:MM)
  endTime?: string;       // 24-hour format (HH:MM)
  name: string;
  cost: number;
  type: 'transport' | 'activity' | 'food' | 'lodging' | 'break';
  sensory?: 'Low' | 'Medium' | 'High';
  autismCertified?: boolean;
  isCustom?: boolean;
  alternatives?: ScheduleItem[];
}

export interface DayPlan {
  dayNumber: number;
  date: string;           // ISO 8601 date string (YYYY-MM-DD)
  items: ScheduleItem[];
  dayBudget: number;
  isComplete: boolean;
}

// Trip planning modes
export type TripMode = 'ai-generated' | 'manual';

// Re-planning scenario types
export type RePlanScenario = 'rain' | 'late' | 'ahead' | 'emergency';

export interface RePlanRequest {
  scenario: RePlanScenario;
  tripId: string;
  dayNumber: number;
  affectedItemIds: string[];
  notes?: string;
}

// Sparks Rating System (§12) — family-verified reviews tied to completed trips
export interface SparkRating {
  id: string;
  tripId: string;
  activityId: string;
  userId: string;
  rating: 1 | 2 | 3 | 4 | 5;   // 1–5 ✨
  comment?: string;
  verifiedCompletion: boolean;   // only allowed for completed trips
  createdAt: string;             // ISO timestamp
}

// Full Trip document stored in Firestore
export interface Trip {
  id: string;
  userId: string;
  title: string;
  mode: TripMode;
  tripStart: TripStart;
  specialCircumstances: SpecialCircumstances;
  days: DayPlan[];
  totalBudget: number;           // must equal sum of dayBudgets
  currency: string;
  status: 'planning' | 'active' | 'completed' | 'archived';
  createdAt: string;
  updatedAt: string;
  ratings?: SparkRating[];
}

// User profile
export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  defaultSpecialCircumstances: SpecialCircumstances;
  subscriptionTier: 'free' | 'spark' | 'spark_plus';
  leanBackModeEnabled: boolean; // Grandparent "Lean Back" read-only mode
  createdAt: string;
}

// Activity Builder types
export interface ActivitySearchResult {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  category: ScheduleItem['type'];
  estimatedCost: number;
  sensoryLevel?: 'Low' | 'Medium' | 'High';
  autismCertified?: boolean;
  rating?: number;
  imageUrl?: string;
  openingHours?: string;
}

// Cloud Function request/response for AI generation
export interface AIGenerationRequest {
  tripStart: TripStart;
  specialCircumstances: SpecialCircumstances;
  budget: number;
  currency: string;
  interests?: string[];
  existingItems?: ScheduleItem[];   // for re-planning
  rePlanScenario?: RePlanScenario;
}

export interface AIGenerationResponse {
  days: DayPlan[];
  totalBudget: number;
  generationNotes?: string;
}
