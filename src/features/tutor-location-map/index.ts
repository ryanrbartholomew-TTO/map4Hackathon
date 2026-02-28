/**
 * Pluggable Tutor Location Map — public API
 *
 * Use in your app:
 * 1. Call setTutorLocationMapConfig() once (e.g. in App.tsx) if you need custom table or distance.
 * 2. Students: render <TutorMapView /> to show tutors on the map.
 * 3. Tutors: render <TutorControls tutorId={...} displayName={...} /> for clock in/out; optionally show <TutorMapView /> too.
 *
 * Requires: Supabase, expo-location, react-native-maps.
 * Env: EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY (or provide supabaseClient in config).
 */

export { setTutorLocationMapConfig, getTutorLocationMapConfig } from './config';
export { TutorMapView } from './components/TutorMapView';
export { TutorControls } from './components/TutorControls';
export type { TutorControlsProps } from './components/TutorControls';
export type { TutorMapViewProps } from './components/TutorMapView';
export { useActiveTutorLocations } from './hooks/useActiveTutorLocations';
export { useTutorClockInOut } from './hooks/useTutorClockInOut';
export { subscribeActiveTutors, upsertActiveTutor, removeActiveTutor } from './supabase';
export { requestPermissionAndGetLocation, watchPosition } from './location';
export type { ActiveTutor, ActiveTutorRow, UserRole, TutorLocationMapConfig } from './types';
