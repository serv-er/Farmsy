import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '../../../lib/mongodb';

const getUserIdFromRequest = (req: NextRequest) => "mock_user_123";

export async function GET(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db("FarmEasyDB");
    const userId = getUserIdFromRequest(req);

    const projects = await db
      .collection("projects")
      .find({ userId: userId })
      .sort({ createdAt: -1 }) // Sort by most recent
      .toArray();
    
    // We rename _id to id for easier frontend use
    const formattedProjects = projects.map(p => ({ ...p, id: p._id.toString() }));

    return NextResponse.json(formattedProjects);

  } catch (error) {
    console.error("Fetch Projects API Error:", error);
    return NextResponse.json({ error: 'Failed to fetch projects.' }, { status: 500 });
  }
}