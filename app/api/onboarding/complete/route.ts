import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '../../../../lib/mongodb';

const getUserIdFromRequest = (req: NextRequest) => "mock_user_123";

export async function POST(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db("FarmEasyDB");
    const data = await req.json();
    const userId = getUserIdFromRequest(req);

    const farmResult = await db.collection("farms").insertOne({
      userId: userId,
      address: data.address,
      location: data.location,
      landSize: data.landSize,
      landUnit: data.landUnit,
      createdAt: new Date(),
    });

    const newProject = {
      userId: userId,
      farmId: farmResult.insertedId.toString(),
      cropName: data.selectedCrop.cropName,
      soilType: data.soilType,
      investmentLevel: data.investmentLevel,
      sowingDate: new Date(),
      status: 'active',
      createdAt: new Date(),
      address: data.address, // Pass address through
    };
    
    const projectResult = await db.collection("projects").insertOne(newProject);
    
    // Asynchronously trigger the schedule generator and DO NOT wait for it
    fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/projects/generate-schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newProject, id: projectResult.insertedId }),
    });

    return NextResponse.json({ success: true, message: 'Onboarding complete!' });
  } catch (error) {
    console.error("Onboarding Complete API Error:", error);
    return NextResponse.json({ error: 'Failed to save onboarding data.' }, { status: 500 });
  }
}