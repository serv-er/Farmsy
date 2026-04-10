import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { latitude, longitude } = await req.json();

    if (!latitude || !longitude) {
      return NextResponse.json({ error: 'Latitude and longitude are required.' }, { status: 400 });
    }

    const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`;
    
    // Our backend server makes the call to Nominatim
    const response = await fetch(nominatimUrl, {
      headers: {
        // --- THE FIX IS HERE ---
        // We are providing a more specific and compliant User-Agent.
        // Nominatim's policy requires this to prevent abuse.
        'User-Agent': 'FarmEasy App/1.0 (baranwalrajesh573@gmail.com)'
      }
    });

    if (!response.ok) {
      // This will now clearly log the reason if it fails again
      const errorBody = await response.text();
      console.error(`Nominatim API failed with status: ${response.status}`, errorBody);
      throw new Error(`Nominatim API failed with status: ${response.status}`);
    }

    const data = await response.json();

    // We send the clean data back to our own frontend
    return NextResponse.json(data);

  } catch (error) {
    console.error('[Reverse Geocode API Error]:', error);
    return NextResponse.json({ error: 'Failed to fetch address.' }, { status: 500 });
  }
}