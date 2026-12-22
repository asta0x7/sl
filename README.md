# FitForm AI

A responsive Next.js App Router app built from the supplied Figma frames. It includes the welcome and goal setup, a gamified System Hub, Training, Rations, Status, Profile, a workout detail screen, and an AI Guide panel. Original Figma art used by the UI is stored under `public/images`.

## Start here

1. Install Node.js 20.9 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add the Supabase project URL, anon key, and NVIDIA API key.
4. Run the migration in `supabase/migrations` in your Supabase project (or with the Supabase CLI).
5. Run `npm run dev` and open `http://localhost:3000`.

The dashboard displays sample wellness values until you connect a signed-in user's data. Supabase browser and server clients are in `src/lib/supabase`. The included `water_logs` migration restricts each user's records with row level security. The AI coach uses NVIDIA's OpenAI-compatible API through `POST /api/coach`; its key stays on the server. Set `NVIDIA_MODEL` to choose another text model available to your NVIDIA API account. Optional meal photo review uses the NVIDIA vision model set with `NVIDIA_VISION_MODEL`; a photo is submitted only after the user chooses and sends one.

## Next steps for a production app

- Add Supabase sign-in and route protection before exposing user-specific records.
- Replace the sample meal, movement, and goal data with queries scoped to the authenticated user.
- Add usage limits and monitoring to `/api/coach` before making the endpoint public.

## Stack

- Next.js App Router and TypeScript
- Tailwind CSS v4
- Supabase SSR clients for cookie-aware server and browser access
- NVIDIA NIM API for the wellness coach
