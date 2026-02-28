/**
 * Location updates with distance filter (e.g. 50m). Uses expo-location.
 * Only tutors use this when clocked in.
 */

import * as Location from 'expo-location';
import { getTutorLocationMapConfig } from './config';

export type LocationCoords = { lat: number; lng: number };

const LOCATION_TIMEOUT_MS = 30_000;

/**
 * Request permission and get current position once.
 * Uses low accuracy so it can work indoors (cell/wifi); throws on timeout, returns null if permission denied.
 */
export async function requestPermissionAndGetLocation(): Promise<LocationCoords | null> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return null;

  const locationPromise = Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Low,
    mayShowUserSettings: true,
  });
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(
      () => reject(new Error('Location took too long. Check that location services are on and try again.')),
      LOCATION_TIMEOUT_MS
    )
  );
  const loc = await Promise.race([locationPromise, timeoutPromise]);
  return { lat: loc.coords.latitude, lng: loc.coords.longitude };
}

/** Start watching position; callback runs when user moves at least distanceFilterMeters */
export function watchPosition(
  onUpdate: (coords: LocationCoords) => void
): { remove: () => void } {
  const meters = getTutorLocationMapConfig().distanceFilterMeters;
  const sub = Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 60_000, // fallback: at least every 60s if no movement
      distanceInterval: meters,
    },
    (loc) => {
      onUpdate({ lat: loc.coords.latitude, lng: loc.coords.longitude });
    }
  );
  let removed = false;
  return {
    remove: () => {
      if (removed) return;
      removed = true;
      sub.then((subscription) => subscription.remove());
    },
  };
}
