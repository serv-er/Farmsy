import {  NextResponse } from 'next/server';
import clientPromise from '../../../lib/mongodb';

// ✅ Removed unused param
const getUserIdFromRequest = () => "mock_user_123";

// ✅ Type for project (basic safe typing)
interface Project {
  _id: unknown;
  userId: string;
  cropName: string | { english?: string; hindi?: string };
  createdAt: Date;
  [key: string]: unknown;
}

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("FarmEasyDB");

    const userId = getUserIdFromRequest();

    const projects = await db
      .collection<Project>("projects")
      .find({ userId })
      .sort({ createdAt: -1 })
      .toArray();

    // ✅ Safe formatting (no implicit any)
    const formattedProjects = projects.map((p) => ({
      ...p,
      id: String(p._id),
    }));

    return NextResponse.json(formattedProjects);

  } catch (error: unknown) {
    console.error("Fetch Projects API Error:", error);

    const message =
      error instanceof Error ? error.message : "Unknown error";

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}