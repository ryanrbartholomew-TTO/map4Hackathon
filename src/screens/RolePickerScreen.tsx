/**
 * Simple role picker for testing. In a real app you'd get role from Firebase Auth custom claims or Firestore.
 */

import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { UserRole } from '../features/tutor-location-map';

interface RolePickerScreenProps {
  onSelect: (role: UserRole) => void;
}

export function RolePickerScreen({ onSelect }: RolePickerScreenProps): React.ReactElement {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tutor location map</Text>
      <Text style={styles.subtitle}>Choose how to test the feature</Text>
      <TouchableOpacity style={styles.button} onPress={() => onSelect('student')}>
        <Text style={styles.buttonText}>View as Student</Text>
        <Text style={styles.hint}>See tutors on the map only</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.button, styles.tutorButton]} onPress={() => onSelect('tutor')}>
        <Text style={styles.buttonText}>View as Tutor</Text>
        <Text style={styles.hint}>Clock in / out, appear on map when in</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 8, color: '#0f172a' },
  subtitle: { fontSize: 14, color: '#64748b', marginBottom: 32 },
  button: {
    backgroundColor: '#3b82f6',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  tutorButton: { backgroundColor: '#8b5cf6' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  hint: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 4 },
});
