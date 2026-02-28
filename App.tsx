import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import type { UserRole } from './src/features/tutor-location-map';
import { MapScreen } from './src/screens/MapScreen';
import { RolePickerScreen } from './src/screens/RolePickerScreen';

// Demo identities (replace with real auth in your app)
const DEMO_TUTOR_ID = 'tutor-demo-1';
const DEMO_TUTOR_NAME = 'Demo Tutor';

export default function App() {
  const [role, setRole] = useState<UserRole | null>(null);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <StatusBar style="auto" />
      {role === null ? (
        <RolePickerScreen onSelect={setRole} />
      ) : (
        <>
          <MapScreen
            role={role}
            tutorId={DEMO_TUTOR_ID}
            displayName={DEMO_TUTOR_NAME}
          />
          <TouchableOpacity
            style={styles.back}
            onPress={() => setRole(null)}
            accessibilityLabel="Back to role picker"
          >
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
        </>
      )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  back: {
    position: 'absolute',
    top: 48,
    left: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.95)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  backText: { fontSize: 16, color: '#334155', fontWeight: '600' },
});
