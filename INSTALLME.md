# Install (one-sentence steps)

1. Go to [supabase.com](https://supabase.com) and create a free account.
2. Click **New project**, name it (e.g. tutor-map), set a database password and save it, pick a region, then click **Create new project** and wait until it’s ready.
3. In the left sidebar go to **Project Settings** (gear) → **API** and copy the **Project URL** (must end in `.supabase.co`) and the **anon public** key.
4. In the same project open **SQL Editor** → **New query**, paste the full SQL from the README “Step 2: Create the table and enable Realtime”, then click **Run**.
5. On your computer open this project folder, copy `.env.example` to `.env`, then put the Project URL and anon key into `.env` as `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
6. In a terminal in this folder run `npm install`.
7. Install **Expo Go** on your phone from the App Store or Play Store.
8. In the same terminal run `npx expo start`, then scan the QR code with your phone (Camera on iOS, Expo Go on Android) to open the app.
9. In the app choose **Student** (see tutors on the map) or **Tutor** (tap **Clock in** to appear on the map, **Clock out** to disappear).
