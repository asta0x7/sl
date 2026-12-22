import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function getUserClient() {
  const supabase = await createClient();
  if (!supabase) return { error: NextResponse.json({ error: "Supabase is not configured." }, { status: 503 }) } as const;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: "Sign in to save your water log." }, { status: 401 }) } as const;
  return { supabase, user } as const;
}

export async function GET() {
  const session = await getUserClient();
  if ("error" in session) return session.error;
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  const { data, error } = await session.supabase.from("water_logs").select("amount_ml").gte("logged_at", since.toISOString());
  if (error) return NextResponse.json({ error: "Could not load today's water log." }, { status: 500 });
  const totalMl = (data ?? []).reduce((sum, log) => sum + log.amount_ml, 0);
  return NextResponse.json({ glasses: Math.floor(totalMl / 250), totalMl });
}

export async function POST() {
  const session = await getUserClient();
  if ("error" in session) return session.error;
  const { error } = await session.supabase.from("water_logs").insert({ user_id: session.user.id, amount_ml: 250 });
  if (error) return NextResponse.json({ error: "Could not save that water log." }, { status: 500 });
  return GET();
}
