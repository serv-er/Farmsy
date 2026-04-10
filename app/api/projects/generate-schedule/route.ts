// app/api/projects/recommend/route.ts
// export const runtime = "node";

import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import clientPromise from "../../../../lib/mongodb";
import { ObjectId } from "mongodb";

/**
 * This route:
 * - lazy-initializes the @google/genai client with GEMINI_API_KEY
 * - calls gemini-2.0-flash-001 to generate a JSON array schedule
 * - inserts tasks into MongoDB "schedules" collection
 *
 * Make sure:
 * - .env.local contains GEMINI_API_KEY and that Next has been restarted
 * - You are NOT importing any @google-cloud/* libs that trigger ADC in same process
 */

type ProjectPayload = {
  id: string;
  userId?: string;
  cropName: { english?: string; hindi?: string } | string;
  address: string;
  sowingDate: string;
  soilType?: string;
  investmentLevel?: string;
};

export async function POST(req: NextRequest) {
  try {
    // --- quick env guard ---
    if (!process.env.GEMINI_API_KEY) {
      console.error("Missing GEMINI_API_KEY");
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY. Add it to .env.local and restart." },
        { status: 500 }
      );
    }

    const project: ProjectPayload = await req.json();

    // basic request validation
    if (!project || !project.id || !project.cropName) {
      return NextResponse.json({ error: "Missing project data (id or cropName)" }, { status: 400 });
    }

    // Build prompt (same structure as you had)
    const cropNameStr =
      typeof project.cropName === "string" ? project.cropName : project.cropName.english ?? JSON.stringify(project.cropName);
    const sowingDateStr = project.sowingDate ? new Date(project.sowingDate).toLocaleDateString() : "unknown";

    const prompt = `
You are 'AI Mitra', a world-class agronomist specializing in Indian agriculture. Your task is to generate a comprehensive, granular, and day-by-day farming schedule.

**Step 1: Determine Duration.**
First, based on the crop and location, determine the standard cultivation lifecycle duration in days. Do not use a generic number.

**Step 2: Generate Schedule.**
Create a detailed schedule for the entire duration you just determined.

**CRITICAL INSTRUCTIONS:**
- You MUST provide a task for every single day for the first 14 days to guide the farmer through the critical germination phase.
- After day 14, you MUST provide at least one task every 3-5 days. Do not skip large periods like weeks. The schedule must be detailed.
- For each task, provide a highly detailed, step-by-step "how-to" in the description. For example, if fertilizing, specify the type (e.g., Urea), the amount (e.g., 25 kg/acre), and the method.
- Your response MUST be ONLY a single, valid JSON array of objects.
- Each object in the array must have three string keys: "day", "title", and "description".

Project Details:
- Crop: ${cropNameStr}
- Location: ${project.address ?? "unknown"}
- Sowing Date: ${sowingDateStr}
- Soil Type: ${project.soilType ?? "unknown"}
- Investment Level: ${project.investmentLevel ?? "unknown"}
`;

    // --- lazy init client to avoid ADC fallback at module import time ---
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    // call model
    let response: any;
    try {
      response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });
    } catch (aiErr: any) {
      console.error("[generate-schedule] GenAI call failed:", aiErr);
      const msg = String(aiErr?.message ?? aiErr);
      // If the SDK still tries to use ADC, surface a clear error
      if (msg.toLowerCase().includes("default credentials") || msg.toLowerCase().includes("could not load")) {
        return NextResponse.json(
          {
            error:
              "GenAI auth error: SDK attempted to use Application Default Credentials. Ensure GEMINI_API_KEY is set and you did not load @google-cloud libs in this process.",
            detail: msg,
          },
          { status: 500 }
        );
      }
      return NextResponse.json({ error: `GenAI call failed: ${msg}` }, { status: 500 });
    }

    // Defensive extraction of text from multiple possible response shapes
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
      console.error("[generate-schedule] Failed to extract model text:", extractErr, "raw:", response);
      return NextResponse.json({ error: "Failed to read model response", detail: String(extractErr) }, { status: 500 });
    }

    // Attempt to extract JSON array from model output (robust)
    const startIndex = text.indexOf("[");
    const endIndex = text.lastIndexOf("]");
    if (startIndex === -1 || endIndex === -1) {
      console.error("[generate-schedule] Model did not return JSON array. Raw output:", text);
      return NextResponse.json(
        {
          error: "AI did not return a valid JSON array. See modelOutput for details.",
          modelOutput: text,
        },
        { status: 500 }
      );
    }

    const cleanedText = text.substring(startIndex, endIndex + 1);
    let scheduleTasks: any[];
    try {
      scheduleTasks = JSON.parse(cleanedText);
      if (!Array.isArray(scheduleTasks)) throw new Error("Parsed value is not an array");
    } catch (parseErr: any) {
      console.error("[generate-schedule] Failed to parse schedule JSON:", parseErr, "cleanedText:", cleanedText);
      return NextResponse.json(
        {
          error: "Failed to parse model JSON output.",
          parseError: String(parseErr),
          modelOutput: cleanedText,
        },
        { status: 500 }
      );
    }

    // Insert tasks into MongoDB
    const client = await clientPromise;
    const db = client.db("FarmEasyDB");

    if (scheduleTasks && scheduleTasks.length > 0) {
      // compute sowingDate base
      const sowingDate = project.sowingDate ? new Date(project.sowingDate) : new Date();

      const tasksToInsert = scheduleTasks.map((task: any) => {
        // ensure day numeric (if model gives "Day 1" or "1", try to coerce)
        let dayNum = parseInt(String(task.day).replace(/\D/g, ""), 10);
        if (Number.isNaN(dayNum)) dayNum = 1;

        // compute actual date for the task (sowingDate + dayNum - 1)
        const taskDate = new Date(sowingDate);
        taskDate.setDate(sowingDate.getDate() + dayNum - 1);

        return {
          projectId: new ObjectId(project.id),
          userId: project.userId ?? null,
          day: dayNum,
          title: String(task.title ?? `Day ${dayNum}`),
          description: String(task.description ?? ""),
          isCompleted: false,
          date: taskDate,
        };
      });

      if (tasksToInsert.length > 0) {
        await db.collection("schedules").insertMany(tasksToInsert);
      }
    }

    return NextResponse.json({ success: true, taskCount: scheduleTasks.length });
  } catch (error: any) {
    console.error("[generate-schedule] Unexpected error:", error);
    return NextResponse.json({ error: "Failed to generate schedule.", detail: String(error?.message ?? error) }, { status: 500 });
  }
}
