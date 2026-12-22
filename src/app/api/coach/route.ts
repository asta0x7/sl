import OpenAI from "openai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { message } = await request.json();
  if (typeof message !== "string" || !message.trim() || message.length > 1000) {
    return NextResponse.json({ error: "Add a message under 1,000 characters." }, { status: 400 });
  }
  if (!process.env.NVIDIA_API_KEY) {
    return NextResponse.json({ error: "Add NVIDIA_API_KEY to .env.local to activate your AI coach." }, { status: 503 });
  }
  try {
    const ai = new OpenAI({ apiKey: process.env.NVIDIA_API_KEY, baseURL: "https://integrate.api.nvidia.com/v1" });
    const response = await ai.chat.completions.create({
      model: process.env.NVIDIA_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b",
      messages: [
        { role: "system", content: "You are FitForm Guide, a friendly fitness and wellness coach. Give practical, encouraging strength training, movement, nutrition, sleep, and habit suggestions. Keep answers concise. Do not diagnose, prescribe, or present yourself as a clinician. For urgent symptoms, advise contacting local emergency services or a qualified clinician." },
        { role: "user", content: message.trim() },
      ],
    });
    return NextResponse.json({ answer: response.choices[0]?.message.content || "I couldn't form a reply just now. Please try again." });
  } catch {
    return NextResponse.json({ error: "The coach could not reply right now. Try again in a moment." }, { status: 502 });
  }
}
