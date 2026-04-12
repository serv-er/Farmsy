import { NextRequest, NextResponse } from "next/server";
import clientPromise from "../../../lib/mongodb";

// ✅ Types
interface Stage {
  name: string;
  startDay: number;
  endDay: number;
}

interface Fertilizer {
  day: number;
  type: string;
  quantity: string;
}

interface Task {
  type: string;
  description: string;
  weatherSensitive: boolean;
}

interface LifecycleDay {
  day: number;
  stage: string;
  isToday: boolean;
  tasks: Task[];
}

interface CropTemplate {
  name: string;
  durationDays: number;
  stages: Stage[];
  irrigationDays?: number[];
  fertilizerPlan?: Fertilizer[];
}

export async function GET(req: NextRequest) {
  try {
    const cropName = req.nextUrl.searchParams.get("crop");
    console.log("Received lifecycle request for crop:", cropName);

    const sowingDateParam = req.nextUrl.searchParams.get("sowingDate");

    if (!cropName) {
      return NextResponse.json(
        { error: "Crop name is required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("FarmEasyDB");

    const cleanedCropName = cropName
      .split("(")[0]
      .replace(/[^a-zA-Z\s]/g, "")
      .trim();

    const template = await db
      .collection<CropTemplate>("crop_templates")
      .findOne({
        name: { $regex: new RegExp(`^${cleanedCropName}$`, "i") }
      });

    if (!template) {
      return NextResponse.json(
        { error: "Crop template not found" },
        { status: 404 }
      );
    }

    const {
      durationDays,
      stages,
      irrigationDays = [],
      fertilizerPlan = []
    } = template;

    const today = new Date();
    let currentDay = 1;

    if (sowingDateParam) {
      const sowingDate = new Date(sowingDateParam);
      const diffTime = today.getTime() - sowingDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      currentDay = diffDays + 1;

      if (currentDay < 1) currentDay = 1;
      if (currentDay > durationDays) currentDay = durationDays;
    }

    // ✅ Typed array
    const lifecycleSchedule: LifecycleDay[] = [];

    for (let day = 1; day <= durationDays; day++) {
      const currentStage = stages.find(
        (stage: Stage) =>
          day >= stage.startDay && day <= stage.endDay
      );

      const tasks: Task[] = [];

      // Irrigation
      if (irrigationDays.includes(day)) {
        tasks.push({
          type: "Irrigation",
          description: "Irrigation required today.",
          weatherSensitive: true
        });
      }

      // Fertilizer
      const fertilizer = fertilizerPlan.find(
        (f: Fertilizer) => f.day === day
      );

      if (fertilizer) {
        tasks.push({
          type: "Fertilizer",
          description: `Apply ${fertilizer.type} (${fertilizer.quantity})`,
          weatherSensitive: false
        });
      }

      if (tasks.length === 0) {
        tasks.push({
          type: "Monitoring",
          description: "Monitor crop health.",
          weatherSensitive: false
        });
      }

      lifecycleSchedule.push({
        day,
        stage: currentStage?.name || "General",
        isToday: day === currentDay,
        tasks
      });
    }

    const activeStage = stages.find(
      (stage: Stage) =>
        currentDay >= stage.startDay &&
        currentDay <= stage.endDay
    );

    const progressPercentage = Math.floor(
      (currentDay / durationDays) * 100
    );

    const todaysTasks =
      lifecycleSchedule.find(d => d.day === currentDay)?.tasks || [];

    return NextResponse.json({
      crop: template.name,
      durationDays,
      currentDay,
      currentStage: activeStage?.name || "General",
      progressPercentage,
      todaysTasks,
      lifecycle: lifecycleSchedule
    });

  } catch (error) {
    console.error("Lifecycle API Error:", error);

    return NextResponse.json(
      { error: "Failed to generate lifecycle." },
      { status: 500 }
    );
  }
}