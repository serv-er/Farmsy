// app/api/projects/recommend/route.ts
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

/**
 * NOTES:
 * - Ensure .env.local contains GEMINI_API_KEY and OPENWEATHERMAP_API_KEY
 * - Do NOT import any @google-cloud/* libs in the same process
 * - This handler uses lazy client init to avoid ADC fallback
 */

// Zod schema
const recommendationSchema = z.object({
  address: z.string(),
  location: z.object({
    coordinates: z.array(z.number()).length(2),
  }),
  landSize: z.string(),
  soilType: z.string(),
  investmentLevel: z.string(),
  nitrogen: z.string().optional(),
  phosphorus: z.string().optional(),
  potassium: z.string().optional(),
  ph: z.string().optional(),
});

const getCurrentSeason = () => {
  const month = new Date().getMonth();
  if (month >= 5 && month <= 9) return "Kharif (Monsoon Crop) Season";
  if (month >= 10 || month <= 2) return "Rabi (Winter Crop) Season";
  return "Zaid (Summer Crop) Season";
};

async function fetchWithTimeout(url: string, opts: RequestInit = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...opts, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(id);
  }
}

export async function POST(req: NextRequest) {
  try {
    // --- env checks ---
    if (!process.env.GEMINI_API_KEY) {
      console.error("Missing GEMINI_API_KEY in environment.");
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY. Set it in .env.local and restart." },
        { status: 500 }
      );
    }
    if (!process.env.OPENWEATHERMAP_API_KEY) {
      console.error("Missing OPENWEATHERMAP_API_KEY in environment.");
      return NextResponse.json(
        { error: "Missing OPENWEATHERMAP_API_KEY. Set it in .env.local and restart." },
        { status: 500 }
      );
    }

    // parse + validate
    const body = await req.json();
    const validation = recommendationSchema.safeParse(body);
    if (!validation.success) {
      console.error("Invalid input:", validation.error.format());
      return NextResponse.json({ error: "Invalid input", details: validation.error.format() }, { status: 400 });
    }
    const farmData = validation.data;

    // weather fetch
    const [lon, lat] = farmData.location.coordinates;
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${process.env.OPENWEATHERMAP_API_KEY}&units=metric`;
    let weatherData: any;
    try {
      const weatherResp = await fetchWithTimeout(weatherUrl, {}, 15000);
      if (!weatherResp.ok) {
        const bodyText = await weatherResp.text().catch(() => "");
        console.error("OpenWeather non-ok response:", weatherResp.status, bodyText);
        return NextResponse.json({ error: `Weather API returned ${weatherResp.status}`, detail: bodyText }, { status: 502 });
      }
      weatherData = await weatherResp.json();
    } catch (werr: any) {
      console.error("Weather fetch failed:", werr);
      const msg = werr?.name === "AbortError" ? "Weather fetch timed out" : `Weather fetch failed: ${String(werr?.message ?? werr)}`;
      return NextResponse.json({ error: msg }, { status: 502 });
    }

    if (!weatherData?.main || !weatherData?.weather) {
      console.error("Invalid weather payload:", weatherData);
      return NextResponse.json({ error: "Invalid weather data received." }, { status: 502 });
    }

    const liveWeather = `Temperature: ${weatherData.main.temp}°C, Condition: ${weatherData.weather[0].description}, Humidity: ${weatherData.main.humidity}%`;
    const currentDate = new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });
    const currentSeason = getCurrentSeason();

    let soilDetails = `General Soil Type: ${farmData.soilType}`;
    if (farmData.nitrogen && farmData.phosphorus && farmData.potassium && farmData.ph) {
      soilDetails += `
- Nitrogen (N): ${farmData.nitrogen} kg/ha
- Phosphorus (P): ${farmData.phosphorus} kg/ha
- Potassium (K): ${farmData.potassium} kg/ha
- Soil pH: ${farmData.ph}`;
    }

    const prompt = `
You are 'AI Mitra', an expert agricultural scientist.

Here is the farmer’s data:
- Date: ${currentDate}
- Agricultural Season: ${currentSeason}
- Location: ${farmData.address}
- Weather: ${liveWeather}
- Land Size: ${farmData.landSize} Bigha
- Investment: ${farmData.investmentLevel}
- Soil Details:
${soilDetails}

Based on all this, recommend the top 3 most suitable crops.
Each recommendation should include:
1. cropName (English + Hindi)
2. reason (based on soil/weather)
3. profitPotential ("High", "Medium", "Good")
4. waterNeeds ("Low", "Medium", "High")

Return ONLY a valid JSON array of objects.
`;

    // --- Lazy-init GenAI client here to avoid ADC fallback at import time ---
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

    // call model
    let response: any;
    try {
      response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });
    } catch (aiErr: any) {
      console.error("GenAI SDK call failed:", aiErr);
      const message = String(aiErr?.message ?? aiErr);
      // explicit helpful message if SDK tried to use default credentials
      if (message.toLowerCase().includes("default credentials") || message.toLowerCase().includes("could not load")) {
        return NextResponse.json(
          { error: "GenAI auth error: SDK attempted to use application default credentials. Ensure GEMINI_API_KEY is set and no @google-cloud libs are loaded.", detail: message },
          { status: 500 }
        );
      }
      return NextResponse.json({ error: `GenAI call failed: ${message}` }, { status: 500 });
    }

    // extract text safely
    let text = "";
    try {
      if (typeof response?.text === "function") {
        text = await response.text();
      } else if (typeof response?.output_text === "string") {
        text = response.output_text;
      } else if (typeof response?.text === "string") {
        text = response.text;
      } else if (Array.isArray(response?.output) && response.output.length) {
        text = response.output
          .map((o: any) => {
            if (Array.isArray(o.content)) return o.content.map((c: any) => c.text || "").join("");
            return o.text || "";
          })
          .join("\n");
      } else {
        text = JSON.stringify(response);
      }
    } catch (extractErr: any) {
      console.error("Failed to extract text from model response:", extractErr, "raw response:", response);
      return NextResponse.json({ error: "Failed to read model response", detail: String(extractErr) }, { status: 500 });
    }

    // extract JSON block if present
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
    const cleanedText = jsonMatch ? jsonMatch[1] : text;

    // parse JSON
    try {
      const recommendations = JSON.parse(cleanedText);
      return NextResponse.json(recommendations);
    } catch (parseErr: any) {
      console.error("Failed to parse model output as JSON:", parseErr, "modelOutput:", cleanedText);
      return NextResponse.json(
        {
          error: "AI output parse error. Model did not return valid JSON.",
          modelOutput: cleanedText,
        },
        { status: 500 }
      );
    }
  } catch (err: any) {
    console.error("[recommend-api] Unexpected error:", err);
    return NextResponse.json({ error: String(err?.message ?? err) }, { status: 500 });
  }
}
