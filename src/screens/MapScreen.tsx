/**
 * Map screen: students see only tutors; tutors see map + clock in/out.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TutorControls, TutorMapView } from '../features/tutor-location-map';
import type { UserRole } from '../features/tutor-location-map';

interface MapScreenProps {
  role: UserRole;
  tutorId: string;
  displayName: string;
}

export function MapScreen({ role, tutorId, displayName }: MapScreenProps): React.ReactElement {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 24);

  return (
    <View style={styles.container}>
      <TutorMapView showMyLocation={role === 'student'} />
      {role === 'tutor' && (
        <View style={[styles.controlsOverlay, { paddingBottom: bottomPadding }]}>
          <TutorControls tutorId={tutorId} displayName={displayName} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  controlsOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
});
