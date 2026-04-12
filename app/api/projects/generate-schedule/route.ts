import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import clientPromise from "../../../../lib/mongodb";
import { ObjectId } from "mongodb";

type ProjectPayload = {
  id: string;
  userId?: string;
  cropName: { english?: string; hindi?: string } | string;
  address: string;
  sowingDate: string;
  soilType?: string;
  investmentLevel?: string;
};

interface ScheduleTask {
  day: string | number;
  title: string;
  description: string;
}

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY" },
        { status: 500 }
      );
    }

    const project: ProjectPayload = await req.json();

    if (!project?.id || !project?.cropName) {
      return NextResponse.json(
        { error: "Missing project data" },
        { status: 400 }
      );
    }

    const cropNameStr =
      typeof project.cropName === "string"
        ? project.cropName
        : project.cropName.english ?? "unknown";

    const sowingDateStr = project.sowingDate
      ? new Date(project.sowingDate).toLocaleDateString()
      : "unknown";

    const prompt = `
You are an expert agronomist.

Generate a detailed farming schedule.

Rules:
- First 14 days → DAILY tasks
- After that → every 3-5 days
- Return ONLY JSON array:
[{ "day": "1", "title": "...", "description": "..." }]

Crop: ${cropNameStr}
Location: ${project.address ?? "unknown"}
Sowing Date: ${sowingDateStr}
Soil: ${project.soilType ?? "unknown"}
Investment: ${project.investmentLevel ?? "unknown"}
`;

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    let response;
    try {
      response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          { role: "user", parts: [{ text: prompt }] }
        ]
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Unknown error";

      return NextResponse.json(
        { error: `GenAI failed: ${message}` },
        { status: 500 }
      );
    }

    // ✅ SAFE TEXT EXTRACTION (NO any)
    let text = "";

    if (typeof response.text === "string") {
      text = response.text;
    } else {
      text = JSON.stringify(response);
    }

    // Extract JSON array
    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");

    if (start === -1 || end === -1) {
      return NextResponse.json(
        { error: "AI did not return valid JSON", raw: text },
        { status: 500 }
      );
    }

    const cleaned = text.substring(start, end + 1);

    let scheduleTasks: ScheduleTask[];

    try {
      const parsed = JSON.parse(cleaned);

      if (!Array.isArray(parsed)) {
        throw new Error("Not an array");
      }

      scheduleTasks = parsed;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Parse error";

      return NextResponse.json(
        { error: message, raw: cleaned },
        { status: 500 }
      );
    }

    const client = await clientPromise;
    const db = client.db("FarmEasyDB");

    if (scheduleTasks.length > 0) {
      const sowingDate = project.sowingDate
        ? new Date(project.sowingDate)
        : new Date();

      const tasksToInsert = scheduleTasks.map((task) => {
        let dayNum = parseInt(String(task.day).replace(/\D/g, ""), 10);
        if (Number.isNaN(dayNum)) dayNum = 1;

        const taskDate = new Date(sowingDate);
        taskDate.setDate(sowingDate.getDate() + dayNum - 1);

        return {
          projectId: new ObjectId(project.id),
          userId: project.userId ?? null,
          day: dayNum,
          title: task.title || `Day ${dayNum}`,
          description: task.description || "",
          isCompleted: false,
          date: taskDate,
        };
      });

      if (tasksToInsert.length > 0) {
        await db.collection("schedules").insertMany(tasksToInsert);
      }
    }

    return NextResponse.json({
      success: true,
      taskCount: scheduleTasks.length
    });

  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown error";

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}