/**
 * Feature config with defaults. Override via setTutorLocationMapConfig() when plugging in.
 */

import type { TutorLocationMapConfig } from './types';

const DEFAULTS: Required<Omit<TutorLocationMapConfig, 'supabaseClient'>> = {
  activeTutorsTable: 'active_tutors',
  distanceFilterMeters: 50,
};

let config: TutorLocationMapConfig = { ...DEFAULTS };

export function setTutorLocationMapConfig(overrides: TutorLocationMapConfig): void {
  config = { ...DEFAULTS, ...overrides };
}

export function getTutorLocationMapConfig(): TutorLocationMapConfig & {
  activeTutorsTable: string;
  distanceFilterMeters: number;
} {
  return {
    activeTutorsTable: config.activeTutorsTable ?? DEFAULTS.activeTutorsTable,
    distanceFilterMeters: config.distanceFilterMeters ?? DEFAULTS.distanceFilterMeters,
    supabaseClient: config.supabaseClient,
  };
}
