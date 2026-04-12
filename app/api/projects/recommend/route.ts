import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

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

// Types for safer handling
interface WeatherResponse {
  main?: {
    temp: number;
    humidity: number;
  };
  weather?: {
    description: string;
  }[];
}

interface AIResponse {
  text?: string | (() => Promise<string>);
  output_text?: string;
  output?: {
    content?: { text?: string }[];
    text?: string;
  }[];
}

const getCurrentSeason = () => {
  const month = new Date().getMonth();
  if (month >= 5 && month <= 9) return "Kharif (Monsoon Crop) Season";
  if (month >= 10 || month <= 2) return "Rabi (Winter Crop) Season";
  return "Zaid (Summer Crop) Season";
};

async function fetchWithTimeout(
  url: string,
  opts: RequestInit = {},
  timeoutMs = 15000
) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...opts, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY" },
        { status: 500 }
      );
    }

    if (!process.env.OPENWEATHERMAP_API_KEY) {
      return NextResponse.json(
        { error: "Missing OPENWEATHERMAP_API_KEY" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const validation = recommendationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid input", details: validation.error.format() },
        { status: 400 }
      );
    }

    const farmData = validation.data;

    const [lon, lat] = farmData.location.coordinates;

    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${process.env.OPENWEATHERMAP_API_KEY}&units=metric`;

    let weatherData: WeatherResponse;

    try {
      const weatherResp = await fetchWithTimeout(weatherUrl);

      if (!weatherResp.ok) {
        const text = await weatherResp.text().catch(() => "");
        return NextResponse.json(
          { error: `Weather API error`, detail: text },
          { status: 502 }
        );
      }

      weatherData = (await weatherResp.json()) as WeatherResponse;

    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Weather fetch failed";

      return NextResponse.json(
        { error: msg },
        { status: 502 }
      );
    }

    if (!weatherData.main || !weatherData.weather) {
      return NextResponse.json(
        { error: "Invalid weather data" },
        { status: 502 }
      );
    }

    const liveWeather = `Temperature: ${weatherData.main.temp}°C, Condition: ${weatherData.weather[0].description}, Humidity: ${weatherData.main.humidity}%`;

    // const currentDate = new Date().toLocaleDateString("en-IN");
    const currentSeason = getCurrentSeason();

    const prompt = `
You are an expert agricultural scientist.

Recommend top 3 crops.

Return ONLY JSON array:
[{ "cropName": "", "reason": "", "profitPotential": "", "waterNeeds": "" }]

Location: ${farmData.address}
Weather: ${liveWeather}
Soil: ${farmData.soilType}
Season: ${currentSeason}
`;

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    let response: AIResponse;

    try {
      response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ role: "user", parts: [{ text: prompt }] }]
      }) as AIResponse;

    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "AI error";

      return NextResponse.json(
        { error: msg },
        { status: 500 }
      );
    }

    let text = "";

    try {
      if (typeof response.text === "function") {
        text = await response.text();
      } else if (typeof response.text === "string") {
        text = response.text;
      } else if (typeof response.output_text === "string") {
        text = response.output_text;
      } else if (Array.isArray(response.output)) {
        text = response.output
          .map(o =>
            o.content?.map(c => c.text || "").join("") || o.text || ""
          )
          .join("\n");
      } else {
        text = JSON.stringify(response);
      }
    } catch {
      return NextResponse.json(
        { error: "Failed to extract AI response" },
        { status: 500 }
      );
    }

    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");

    if (start === -1 || end === -1) {
      return NextResponse.json(
        { error: "Invalid AI response", raw: text },
        { status: 500 }
      );
    }

    const cleaned = text.substring(start, end + 1);

    try {
      const parsed = JSON.parse(cleaned);
      return NextResponse.json(parsed);
    } catch {
      return NextResponse.json(
        { error: "Failed to parse AI JSON", raw: cleaned },
        { status: 500 }
      );
    }

  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";

    return NextResponse.json(
      { error: msg },
      { status: 500 }
    );
  }
}