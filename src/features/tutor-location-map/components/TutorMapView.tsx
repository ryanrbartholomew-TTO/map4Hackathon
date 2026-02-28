/**
 * Map that shows all clocked-in tutors (real-time from Supabase). Students see tutor markers
 * and optionally their own location (device only, never sent to server). Tutors see the same
 * map and use clock in/out to appear or disappear for students.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import type { ActiveTutor } from '../types';
import { useActiveTutorLocations } from '../hooks/useActiveTutorLocations';

const DEFAULT_REGION = {
  latitude: 40.25,
  longitude: -111.65,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

export interface TutorMapViewProps {
  /** When true, show this device's location on the map (students only; never sent to server) */
  showMyLocation?: boolean;
}

export function TutorMapView({ showMyLocation = false }: TutorMapViewProps): React.ReactElement {
  const { tutors, loading } = useActiveTutorLocations();
  const [canShowMyLocation, setCanShowMyLocation] = useState(false);

  useEffect(() => {
    if (!showMyLocation) {
      setCanShowMyLocation(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (!cancelled) setCanShowMyLocation(status === 'granted');
    })();
    return () => {
      cancelled = true;
    };
  }, [showMyLocation]);

  const region = useMemo(() => {
    if (tutors.length === 0) return DEFAULT_REGION;
    const lats = tutors.map((t) => t.lat);
    const lngs = tutors.map((t) => t.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const pad = 0.005;
    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: Math.max(0.02, maxLat - minLat + pad),
      longitudeDelta: Math.max(0.02, maxLng - minLng + pad),
    };
  }, [tutors]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <MapView
      style={styles.map}
      initialRegion={region}
      showsUserLocation={showMyLocation && canShowMyLocation}
      showsMyLocationButton={showMyLocation && canShowMyLocation}
    >
      {tutors.map((t) => (
        <Marker
          key={t.id}
          coordinate={{ latitude: t.lat, longitude: t.lng }}
          title={t.displayName}
          description="Tutor"
        />
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1, width: '100%' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
