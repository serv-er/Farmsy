import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '../../../../lib/mongodb';
// import { ObjectId } from 'mongodb';

// ✅ Removed unused param (for now still mock)
const getUserIdFromRequest = () => "mock_user_123";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // ✅ Basic validation
    if (!body?.goal || typeof body.goal !== "string") {
      return NextResponse.json(
        { error: 'Invalid goal' },
        { status: 400 }
      );
    }

    const userId = getUserIdFromRequest();

    const client = await clientPromise;
    const db = client.db("FarmEasyDB");

    // ⚠️ Since you're using mock user, use userId field (NOT _id)
    const result = await db.collection("users").updateOne(
      { userId: userId }, // ✅ safer than fake ObjectId
      { $set: { primaryGoal: body.goal } }
    );

    // Optional: check if user exists
    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });

  } catch (error: unknown) {
    console.error("Set Goal API Error:", error);

    const message =
      error instanceof Error ? error.message : "Unknown error";

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}