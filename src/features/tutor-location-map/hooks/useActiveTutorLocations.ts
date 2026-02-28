/**
 * Hook for students: real-time list of active tutors on the map.
 */

import { useEffect, useState } from 'react';
import { subscribeActiveTutors } from '../supabase';
import type { ActiveTutor } from '../types';

export function useActiveTutorLocations(): {
  tutors: ActiveTutor[];
  loading: boolean;
  error: Error | null;
} {
  const [tutors, setTutors] = useState<ActiveTutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setLoading(true);
    const unsub = subscribeActiveTutors((next) => {
      setTutors(next);
      setLoading(false);
    });
    return () => {
      unsub();
    };
  }, []);

  return { tutors, loading, error };
}
