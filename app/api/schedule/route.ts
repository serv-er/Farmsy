import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '../../../lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const projectId = req.nextUrl.searchParams.get('projectId');
    if (!projectId) {
      return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
    }

    // --- NEW TIMEZONE-PROOF LOGIC ---
    // Get the start of today in the server's local timezone
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // Get the end of today
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    
    // Find all tasks for the next 7 days from the start of today
    const sevenDaysFromNow = new Date(startOfToday);
    sevenDaysFromNow.setDate(startOfToday.getDate() + 7);

    const client = await clientPromise;
    const db = client.db("FarmEasyDB");

    const tasks = await db
      .collection("schedules")
      .find({ 
        projectId: new ObjectId(projectId),
        // Query for a date range from the start of today up to 7 days from now
        date: { $gte: startOfToday, $lt: sevenDaysFromNow }
      })
      .sort({ date: 1 })
      .toArray();

    return NextResponse.json(tasks);
  } catch (error) {
    console.error("Fetch Schedule API Error:", error);
    return NextResponse.json({ error: 'Failed to fetch schedule.' }, { status: 500 });
  }
}


