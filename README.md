# Tutor location map (pluggable feature)

Two roles: **students** see only tutors on a map; **tutors** clock in/out and their dot appears or disappears. Tutor position updates when they move **50m+** (configurable). Built so you can test it here and then plug the feature into your main app.

## Tech (all free-tier friendly)

- **Expo (React Native)** — one codebase, iOS + Android
- **Supabase** — PostgreSQL database + **Realtime** for live tutor positions
- **expo-location** — foreground location with `distanceInterval: 50` so updates only after ~50m movement
- **react-native-maps** — map (Google Maps SDK on device is free for mobile; add API key for Android if needed)

## Quick start (this repo)

1. **Install**
   ```bash
   npm install
   ```

2. **Supabase** — see the [Setup guide](#setup-guide-supabase) below for detailed steps.

3. **Run**
   ```bash
   npx expo start
   ```
   Open in Expo Go on a device. Choose **Student** (map only) or **Tutor** (clock in → you appear; move 50m+ → position updates; clock out → you disappear).

---

## Setup guide: Supabase

This section explains **what** each step is and **exactly what to do** so the app can talk to Supabase.

### What’s going on

- The app stores “who is clocked in and where” in a **Supabase table**. Students read that list (and subscribe to changes) to show tutor dots; tutors insert/update/delete their row when they clock in/out or move.
- To connect to **your** Supabase project, the app needs the **project URL** and the **anonymous (public) API key**. We put those in a **`.env`** file so you don’t hardcode secrets in the repo.
- **Realtime** is Supabase’s live subscription: when a tutor clocks in, moves, or clocks out, every student’s app gets the update so the map stays in sync.
- **Row Level Security (RLS)** controls who can read or write which rows. We set policies so anyone can read active tutors and (for the demo) anyone can write; you can tighten this when you add auth.

You need to: (1) create a Supabase project and get URL + key, (2) create the table and enable Realtime, (3) add the keys to `.env`, (4) optionally set RLS.

---

### Step 1: Create a Supabase project and get your keys (for `.env`)

1. Go to **[Supabase](https://supabase.com)** and sign in (or create an account).
2. Click **“New project”**. Pick an organization (or create one), choose a name (e.g. `tutor-map-demo`), set a database password (save it somewhere safe), and pick a region. Click **Create new project** and wait until it’s ready.
3. In the left sidebar, open **Project Settings** (gear icon) → **API**.
4. You’ll see:
   - **Project URL** — use this exact value (e.g. `https://abcdefgh.supabase.co`). It must end in **`.supabase.co`**. Do **not** use the URL from your browser (e.g. `https://supabase.com/dashboard/project/...`); that is the dashboard page, not the API.
   - **Project API keys** — use the **`anon` `public`** key (not the `service_role` secret).
5. In your project folder, copy **`.env.example`** to **`.env`** (same folder as `package.json`).
6. In **`.env`**, set:
   - `EXPO_PUBLIC_SUPABASE_URL` = the **Project URL** from step 4 (must look like `https://YOUR_PROJECT_REF.supabase.co`)
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` = the **anon public** key

   No quotes needed. Example (fake values):
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

**Why:** The app uses these at build time to connect to your Supabase project. Without them, the map and clock in/out won’t work.

---

### Step 2: Create the table and enable Realtime

The app expects a table named **`active_tutors`** with one row per clocked-in tutor. Supabase Realtime will broadcast inserts/updates/deletes so students’ maps update live.

1. In the Supabase Dashboard left sidebar, open **SQL Editor**.
2. Click **New query** and paste the following SQL, then click **Run**:

   ```sql
   -- Table: one row per tutor who is currently clocked in
   create table public.active_tutors (
     tutor_id     text primary key,
     display_name text not null,
     lat          double precision not null,
     lng          double precision not null,
     last_updated bigint not null
   );

   -- Allow Realtime to broadcast changes on this table
   alter publication supabase_realtime add table public.active_tutors;

   -- Optional: allow anyone to read and write for the demo (no auth yet).
   -- For production, replace with RLS policies that check auth.uid() and roles.
   alter table public.active_tutors enable row level security;

   create policy "Allow read for everyone"
     on public.active_tutors for select
     using (true);

   create policy "Allow insert for everyone"
     on public.active_tutors for insert
     with check (true);

   create policy "Allow update for everyone"
     on public.active_tutors for update
     using (true);

   create policy "Allow delete for everyone"
     on public.active_tutors for delete
     using (true);
   ```

3. Confirm the table exists: go to **Table Editor** and you should see **`active_tutors`** with columns `tutor_id`, `display_name`, `lat`, `lng`, `last_updated`.

**What this does:**

- **`active_tutors`** — stores the current location of each tutor who has clocked in. When they clock out, their row is deleted.
- **`alter publication supabase_realtime add table ...`** — tells Supabase to send Realtime events when rows are inserted, updated, or deleted so the app can refresh the map without polling.
- **RLS policies** — for the demo, “everyone” can read and write. Once you add Supabase Auth, you can change these to `auth.uid() = tutor_id` for write and `true` or “signed-in users only” for read.

**Why Realtime:** Students subscribe to this table; when a tutor clocks in, moves 50m, or clocks out, Supabase pushes the change and the app updates the map immediately.

---

### Do I need to create indexes?

**No.** The app only selects all rows from `active_tutors` and updates/deletes by `tutor_id` (primary key). You don’t need any extra indexes.

---

### Troubleshooting: “Clock in failed” or Supabase error with empty message

If the app shows “Clock in failed” and the console shows `[Supabase] upsert active_tutors error: { "message": "" }` (empty message), Supabase is almost certainly **blocking the request with RLS** (Row Level Security).

1. In **Supabase Dashboard** go to **Table Editor** → select **`active_tutors`**.
2. Open the **RLS** (or “Policies”) section for that table.
3. Ensure **RLS is enabled** and you have policies that **allow INSERT, UPDATE, and DELETE** for the table. For the demo, the SQL in Step 2 above creates “Allow … for everyone” policies; if you edited or skipped that SQL, run the full block again in **SQL Editor**, or add policies manually so that:
   - **SELECT** is allowed (e.g. `using (true)`).
   - **INSERT** is allowed (e.g. `with check (true)`).
   - **UPDATE** is allowed (e.g. `using (true)`).
   - **DELETE** is allowed (e.g. `using (true)`).

Without these, the anon key cannot insert or update rows and you get an error with an empty message.

**INSERT policy must use WITH CHECK:** For the “Allow insert for everyone” policy, PostgreSQL requires a **WITH CHECK** expression (the row being inserted), not only USING. In the Supabase policy editor, open the Insert policy and ensure it has a **“With check”** (or “Target check”) expression set to `true`. If it only has “Using” and no “With check”, INSERT will be blocked and you can get an empty error.

---

## Pluggable feature: how to use in another project

The feature lives under **`src/features/tutor-location-map/`**. To reuse it:

1. **Copy the feature folder** into your app, e.g. `src/features/tutor-location-map/`.

2. **Copy or adapt Supabase init**  
   The feature imports `supabase` from `../../lib/supabase` by default. If your app already has a Supabase client, pass it when configuring:
   ```ts
   import { setTutorLocationMapConfig } from './src/features/tutor-location-map';

   setTutorLocationMapConfig({
     supabaseClient: yourSupabaseClient,
     activeTutorsTable: 'active_tutors',  // optional
     distanceFilterMeters: 50,            // optional
   });
   ```
   If you keep the same path `src/lib/supabase.ts`, no config is required.

3. **Students**  
   Wherever you want the “see tutors on the map” screen:
   ```tsx
   import { TutorMapView } from './src/features/tutor-location-map';

   <TutorMapView />
   ```

4. **Tutors**  
   Wherever you want clock in/out and (optionally) the same map:
   ```tsx
   import { TutorMapView, TutorControls } from './src/features/tutor-location-map';

   <View style={{ flex: 1 }}>
     <TutorMapView />
     <TutorControls tutorId={currentUser.id} displayName={currentUser.name ?? 'Tutor'} />
   </View>
   ```
   Use your auth user id and display name (or profile from Supabase).

5. **Dependencies**  
   Your project needs: `@supabase/supabase-js`, `expo-location`, `react-native-maps`.  
   Install if missing:  
   `npx expo install expo-location react-native-maps` and `npm install @supabase/supabase-js`.

6. **Permissions**  
   Add `expo-location` to `app.json` `plugins` so iOS/Android get location usage strings. Tutors need foreground location only.

## Public API (from `src/features/tutor-location-map/index.ts`)

- **Components:** `TutorMapView`, `TutorControls`
- **Hooks:** `useActiveTutorLocations()` (students), `useTutorClockInOut(tutorId, displayName)` (tutors)
- **Config:** `setTutorLocationMapConfig({ activeTutorsTable?, distanceFilterMeters?, supabaseClient? })`
- **Low-level:** `subscribeActiveTutors`, `upsertActiveTutor`, `removeActiveTutor`, `requestPermissionAndGetLocation`, `watchPosition`
- **Types:** `ActiveTutor`, `ActiveTutorRow`, `UserRole`, `TutorLocationMapConfig`, etc.

## Data shape

- **Supabase table:** `active_tutors` (or the name you set in config).
- **Primary key:** `tutor_id` (one row per active tutor).
- **Columns:** `tutor_id`, `display_name`, `lat`, `lng`, `last_updated` (bigint, Unix ms).

Clock in upserts the row; movement updates it when the device has moved at least `distanceFilterMeters`; clock out deletes the row so the dot disappears for everyone.

## Free tier notes

- **Supabase:** Free tier includes a PostgreSQL database and Realtime; more than enough for a prototype or campus pilot.
- **Google Maps:** Mobile Maps SDK is free; no key required for iOS (Apple Maps in Expo Go). For Android with Google Maps, add an API key in app config when you build.
- **expo-location:** No cost; uses device GPS and respects the 50m filter to limit writes and battery use.
