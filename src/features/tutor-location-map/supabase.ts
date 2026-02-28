/**
 * Supabase read/write and real-time for active tutors. Used by the feature only; students never write.
 */

import type { RealtimeChannel } from '@supabase/supabase-js';
import { getTutorLocationMapConfig } from './config';
import type { ActiveTutor, ActiveTutorRow } from './types';
import { supabase } from '../../lib/supabase';

function getClient() {
  const { supabaseClient } = getTutorLocationMapConfig();
  return supabaseClient ?? supabase;
}

function getTableName(): string {
  return getTutorLocationMapConfig().activeTutorsTable;
}

function rowToActiveTutor(row: ActiveTutorRow): ActiveTutor {
  return {
    id: row.tutor_id,
    tutorId: row.tutor_id,
    displayName: row.display_name,
    lat: row.lat,
    lng: row.lng,
    lastUpdated: typeof row.last_updated === 'number' ? row.last_updated : new Date(row.last_updated).getTime(),
  };
}

async function fetchActiveTutors(client: ReturnType<typeof getClient>, table: string): Promise<ActiveTutor[]> {
  const { data, error } = await client.from(table).select('*');
  if (error) return [];
  return (data ?? []).map(rowToActiveTutor);
}

/** Subscribe to real-time list of active tutors (for students' map) */
export function subscribeActiveTutors(onUpdate: (tutors: ActiveTutor[]) => void): () => void {
  const client = getClient();
  const table = getTableName();

  let channel: RealtimeChannel;

  const refetch = () => {
    fetchActiveTutors(client, table).then(onUpdate);
  };

  refetch();

  channel = client
    .channel(`active_tutors:${table}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table },
      () => refetch()
    )
    .subscribe();

  return () => {
    channel.unsubscribe();
  };
}

/** Clock in: add or update this tutor in active_tutors */
export async function upsertActiveTutor(
  tutorId: string,
  displayName: string,
  lat: number,
  lng: number
): Promise<void> {
  const client = getClient();
  const table = getTableName();
  const row = {
    tutor_id: tutorId,
    display_name: displayName,
    lat,
    lng,
    last_updated: Date.now(),
  };

  const { error: insertError } = await client.from(table).insert(row);
  if (!insertError) return;

  const code = (insertError as { code?: string }).code;
  if (code === '23505') {
    const { error: updateError } = await client
      .from(table)
      .update({ display_name: displayName, lat, lng, last_updated: row.last_updated })
      .eq('tutor_id', tutorId);
    if (!updateError) return;
    console.error('[Supabase] update active_tutors error:', JSON.stringify(updateError, null, 2));
    throw updateError;
  }

  console.error('[Supabase] insert active_tutors error:', JSON.stringify(insertError, null, 2));
  console.error('[Supabase] error.code:', code);
  if (!insertError.message?.trim()) {
    console.error(
      '[Supabase] Empty message often means RLS. For INSERT, the policy must use WITH CHECK (true), not only USING (true). In Dashboard: edit the "Allow insert for everyone" policy and set the check to "true".'
    );
  }
  throw insertError;
}

/** Clock out: remove this tutor from the map */
export async function removeActiveTutor(tutorId: string): Promise<void> {
  const table = getTableName();
  const { error } = await getClient().from(table).delete().eq('tutor_id', tutorId);
  if (error) throw error;
}
