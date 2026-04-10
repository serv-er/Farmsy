import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '../../../lib/mongodb';

export async function GET(req: NextRequest) {
  try {
    const crop = req.nextUrl.searchParams.get('crop');

    if (!crop) {
      return NextResponse.json(
        { error: 'Crop name is required' },
        { status: 400 }
      );
    }

    const cropKeywords = crop.toLowerCase().split(' ');

    const client = await clientPromise;
    const db = client.db("FarmEasyDB");
    const schemesCollection = db.collection("schemes");

    // 1️⃣ Fetch crop-specific schemes
    const specificSchemes = await schemesCollection.find({
      keywords: { $in: cropKeywords }
    }).toArray();

    // 2️⃣ Fetch general schemes (tagged with "all")
    const generalSchemes = await schemesCollection.find({
      keywords: { $in: ["all"] }
    }).toArray();

    // 3️⃣ Merge without duplicates
    const mergedSchemes = [
      ...specificSchemes,
      ...generalSchemes.filter(
        general =>
          !specificSchemes.some(s => s.name === general.name)
      )
    ];

    return NextResponse.json(mergedSchemes);

  } catch (error) {
    console.error("Schemes API Error:", error);
    return NextResponse.json(
      { error: 'Failed to fetch schemes.' },
      { status: 500 }
    );
  }
}
