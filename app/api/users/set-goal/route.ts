import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '../../../../lib/mongodb';
import { ObjectId } from 'mongodb';

// This is a placeholder for getting the current user's ID from the session token
const getUserIdFromRequest = (req: NextRequest) => "mock_user_123";

export async function POST(req: NextRequest) {
  try {
    const { goal } = await req.json();
    const userId = getUserIdFromRequest(req); // In a real app, you'd get this from the JWT

    const client = await clientPromise;
    const db = client.db("FarmEasyDB");

    // Find the user by a mock ID and update their profile with their chosen goal
    // We'll need to update our verify-otp logic to save the real user ID
    await db.collection("users").updateOne(
      { _id: new ObjectId("replace_with_real_user_id_from_session") }, // This needs a real ID
      { $set: { primaryGoal: goal } }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Set Goal API Error:", error);
    return NextResponse.json({ error: 'Failed to set user goal.' }, { status: 500 });
  }
}