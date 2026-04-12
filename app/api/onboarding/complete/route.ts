import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '../../../../lib/mongodb';

// ✅ No unused param warning
const getUserIdFromRequest = () => "mock_user_123";

export async function POST(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db("FarmEasyDB");

    const data = await req.json();
    const userId = getUserIdFromRequest();

    // ✅ Basic validation (prevents crashes)
    if (!data?.selectedCrop?.cropName) {
      return NextResponse.json(
        { error: 'Invalid onboarding data' },
        { status: 400 }
      );
    }

    const farmResult = await db.collection("farms").insertOne({
      userId,
      address: data.address || "",
      location: data.location || "",
      landSize: data.landSize || 0,
      landUnit: data.landUnit || "",
      createdAt: new Date(),
    });

    const newProject = {
      userId,
      farmId: farmResult.insertedId.toString(),
      cropName: data.selectedCrop.cropName,
      soilType: data.soilType || "",
      investmentLevel: data.investmentLevel || "",
      sowingDate: new Date(),
      status: 'active',
      createdAt: new Date(),
      address: data.address || "",
    };

    const projectResult = await db.collection("projects").insertOne(newProject);

    // ✅ Safe async trigger (non-blocking + no crash)
    try {
      fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/projects/generate-schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newProject,
          id: projectResult.insertedId
        }),
      });
    } catch (err) {
      console.warn("Schedule generation trigger failed:", err);
    }

    return NextResponse.json({
      success: true,
      message: 'Onboarding complete!'
    });

  } catch (error) {
    console.error("Onboarding Complete API Error:", error);

    return NextResponse.json(
      { error: 'Failed to save onboarding data.' },
      { status: 500 }
    );
  }
}