/**
 * Types for the pluggable tutor location map feature.
 * Students see only tutors on the map; tutors clock in/out and update location when moving ~50m+.
 */

export type UserRole = 'student' | 'tutor';

/** One active tutor as stored in DB and shown on the map */
export interface ActiveTutor {
  id: string;
  tutorId: string;
  displayName: string;
  lat: number;
  lng: number;
  lastUpdated: number; // Unix ms
}

/** Supabase row shape for active_tutors table (snake_case) */
export interface ActiveTutorRow {
  tutor_id: string;
  display_name: string;
  lat: number;
  lng: number;
  last_updated: number;
}

/** Config passed when integrating the feature into your app */
export interface TutorLocationMapConfig {
  /** Table name for active tutors (default: 'active_tutors') */
  activeTutorsTable?: string;
  /** Min distance in meters before updating tutor location (default: 50) */
  distanceFilterMeters?: number;
  /** Optional: custom Supabase client if you already create one elsewhere */
  supabaseClient?: import('@supabase/supabase-js').SupabaseClient;
}
