/**
 * Clock In / Clock Out controls for tutors. Use with useTutorClockInOut.
 */

import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTutorClockInOut } from '../hooks/useTutorClockInOut';

export interface TutorControlsProps {
  tutorId: string;
  displayName: string;
}

export function TutorControls({ tutorId, displayName }: TutorControlsProps): React.ReactElement {
  const { isClockedIn, clockIn, clockOut } = useTutorClockInOut(tutorId, displayName);
  const [loading, setLoading] = useState(false);

  const handleClockIn = async () => {
    setLoading(true);
    const result = await clockIn();
    setLoading(false);
    if (!result.ok) {
      const errMsg = result.error ?? 'Unknown error';
      console.error('[Clock in] Failed:', errMsg);
      Alert.alert('Clock in failed', errMsg);
    }
  };

  const handleClockOut = async () => {
    setLoading(true);
    await clockOut();
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="small" />
      ) : isClockedIn ? (
        <TouchableOpacity style={[styles.button, styles.clockOut]} onPress={handleClockOut}>
          <Text style={styles.buttonText}>Clock out</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={[styles.button, styles.clockIn]} onPress={handleClockIn}>
          <Text style={styles.buttonText}>Clock in</Text>
        </TouchableOpacity>
      )}
      {isClockedIn && (
        <Text style={styles.hint}>You are visible on the map. Move 50m+ to update position.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, alignItems: 'center' },
  button: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8, minWidth: 140 },
  clockIn: { backgroundColor: '#22c55e' },
  clockOut: { backgroundColor: '#ef4444' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  hint: { marginTop: 8, fontSize: 12, color: '#666' },
});
