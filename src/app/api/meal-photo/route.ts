import OpenAI from "openai";
import { NextResponse } from "next/server";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  if (!process.env.NVIDIA_API_KEY) {
    return NextResponse.json({ error: "Add NVIDIA_API_KEY to .env.local to activate meal photo review." }, { status: 503 });
  }
  const formData = await request.formData();
  const photo = formData.get("photo");
  if (!(photo instanceof File) || !allowedTypes.has(photo.type)) {
    return NextResponse.json({ error: "Choose a JPG, PNG, or WebP meal photo." }, { status: 400 });
  }
  if (photo.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "Choose a photo smaller than 5 MB." }, { status: 413 });
  }
  try {
    const imageData = Buffer.from(await photo.arrayBuffer()).toString("base64");
    const ai = new OpenAI({ apiKey: process.env.NVIDIA_API_KEY, baseURL: "https://integrate.api.nvidia.com/v1" });
    const response = await ai.chat.completions.create({
      model: process.env.NVIDIA_VISION_MODEL || "nvidia/nemotron-3.5-super-vl-120b-a12b",
      max_tokens: 600,
      temperature: 0.3,
      messages: [
        { role: "system", content: "You are FitForm Guide reviewing a meal photo. Identify foods and visible ingredients that are reasonably clear. State uncertainty when present. Offer one friendly, practical nutrition observation. Do not infer the person's health, body, identity, or dietary needs. Do not claim precise calories or nutrients from an image." },
        { role: "user", content: [
          { type: "text", text: "Review this meal photo. Name the likely dishes and visible ingredients, then give one balanced, non-judgmental observation. Keep it concise." },
          { type: "image_url", image_url: { url: `data:${photo.type};base64,${imageData}` } },
        ] },
      ],
    });
    const answer = response.choices[0]?.message.content;
    return NextResponse.json({ answer: typeof answer === "string" ? answer : "I couldn't identify the meal clearly. You can add a note instead." });
  } catch {
    return NextResponse.json({ error: "Meal photo review failed. You can try another photo or add a note instead." }, { status: 502 });
  }
}
