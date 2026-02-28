/**
 * Hook for tutors: clock in (start location tracking), clock out (stop and remove from map).
 * Location updates when they move at least distanceFilterMeters (e.g. 50m).
 */

import { useCallback, useRef, useState } from 'react';
import { removeActiveTutor, upsertActiveTutor } from '../supabase';
import { requestPermissionAndGetLocation, watchPosition } from '../location';

function getErrorMessage(e: unknown): string {
  if (e instanceof Error) return e.message || EMPTY_ERROR_FALLBACK;
  if (e && typeof e === 'object' && 'message' in e) {
    const msg = String((e as { message: unknown }).message);
    if (msg.trim()) return msg;
  }
  return EMPTY_ERROR_FALLBACK;
}

const EMPTY_ERROR_FALLBACK =
  'Supabase rejected the request (often due to RLS). Add policies on active_tutors that allow INSERT/UPDATE/DELETE — see README.';

function getSupabaseErrorHint(message: string): string {
  if (!message.trim()) return ' See README: run the SQL to create active_tutors and its RLS policies.';
  const m = message.toLowerCase();
  if (m.includes('row-level security') || m.includes('policy') || m.includes('rls'))
    return ' Your Supabase RLS policies may be blocking insert. Add a policy that allows insert on active_tutors (see README).';
  if (m.includes('does not exist') || m.includes('relation'))
    return ' The active_tutors table may be missing. Run the SQL from the README in Supabase SQL Editor.';
  if (m.includes('fetch') || m.includes('network') || m.includes('jwt') || m.includes('failed to fetch'))
    return ' Check your .env: EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.';
  return '';
}

export function useTutorClockInOut(tutorId: string, displayName: string): {
  isClockedIn: boolean;
  clockIn: () => Promise<{ ok: boolean; error?: string }>;
  clockOut: () => Promise<void>;
} {
  const [isClockedIn, setIsClockedIn] = useState(false);
  const watchRef = useRef<{ remove: () => void } | null>(null);

  const clockIn = useCallback(async () => {
    let coords: { lat: number; lng: number } | null = null;
    try {
      coords = await requestPermissionAndGetLocation();
    } catch (e) {
      console.error('[Clock in] Location error (raw):', e);
      return {
        ok: false,
        error: e instanceof Error ? e.message : 'Could not get location.',
      };
    }
    if (!coords) {
      return { ok: false, error: 'Location permission denied' };
    }
    try {
      await upsertActiveTutor(tutorId, displayName, coords.lat, coords.lng);
      setIsClockedIn(true);
      watchRef.current = watchPosition((next) => {
        upsertActiveTutor(tutorId, displayName, next.lat, next.lng).catch(() => {});
      });
      return { ok: true };
    } catch (e) {
      console.error('[Clock in] Supabase/upsert error (raw):', e);
      if (e && typeof e === 'object' && 'error' in e) {
        console.error('[Clock in] Supabase .error:', (e as { error: unknown }).error);
      }
      const msg = getErrorMessage(e);
      const hint = getSupabaseErrorHint(msg);
      const fullError = msg + hint;
      console.error('[Clock in] Message shown to user:', fullError);
      return { ok: false, error: fullError };
    }
  }, [tutorId, displayName]);

  const clockOut = useCallback(async () => {
    watchRef.current?.remove();
    watchRef.current = null;
    try {
      await removeActiveTutor(tutorId);
    } finally {
      setIsClockedIn(false);
    }
  }, [tutorId]);

  return { isClockedIn, clockIn, clockOut };
}
