import { NextRequest, NextResponse } from "next/server";
import clientPromise from "../../../lib/mongodb";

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

   // Extract only English characters (before any brackets or Hindi text)
const cleanedCropName = cropName
  .split("(")[0]      // remove everything after (
  .replace(/[^a-zA-Z\s]/g, "")  // remove non-english characters
  .trim();

const template = await db
  .collection("crop_templates")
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

    // -----------------------------------
    // Handle sowing date + current day
    // -----------------------------------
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

    // -----------------------------------
    // Generate lifecycle schedule
    // -----------------------------------
    const lifecycleSchedule: any[] = [];

    for (let day = 1; day <= durationDays; day++) {
      const currentStage = stages.find(
        (stage: any) =>
          day >= stage.startDay && day <= stage.endDay
      );

      const tasks: any[] = [];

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
        (f: any) => f.day === day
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

    // -----------------------------------
    // Determine current stage
    // -----------------------------------
    const activeStage = stages.find(
      (stage: any) =>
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
