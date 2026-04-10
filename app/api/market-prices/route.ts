import { NextRequest, NextResponse } from 'next/server';

async function fetchWithRetry(url: string, retries = 2, timeout = 8000) {
  for (let i = 0; i <= retries; i++) {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'FarmEasy-App/1.0',
          'Accept': 'application/json'
        }
      });

      clearTimeout(id);

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      return await response.json();

    } catch (error) {
      if (i === retries) throw error;
      await new Promise(res => setTimeout(res, 1000)); // small delay before retry
    }
  }
}

async function fetchPricesForDate(date: Date, cropName: string, apiKey: string) {
  const dateString = `${date.getDate().toString().padStart(2, '0')}-${(date.getMonth() + 1)
    .toString()
    .padStart(2, '0')}-${date.getFullYear()}`;

  const url = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${apiKey}&format=json&filters[state]=Uttar%20Pradesh&filters[commodity]=${encodeURIComponent(
    cropName
  )}&filters[arrival_date]=${dateString}&limit=5`;

  return fetchWithRetry(url);
}

export async function GET(req: NextRequest) {
  try {
    const cropName = req.nextUrl.searchParams.get('crop');
    if (!cropName)
      return NextResponse.json(
        { error: 'Crop name is required' },
        { status: 400 }
      );

    const formattedCropName =
      cropName.charAt(0).toUpperCase() +
      cropName.slice(1).toLowerCase();

    const apiKey = process.env.DATA_GOV_IN_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Missing DATA_GOV_IN_API_KEY' },
        { status: 500 }
      );
    }

    let data = null;
    let isDataFromToday = true;

    try {
      data = await fetchPricesForDate(new Date(), formattedCropName, apiKey);
    } catch {
      console.warn("Today's data failed, trying yesterday...");
    }

    if (!data?.records?.length) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      try {
        data = await fetchPricesForDate(yesterday, formattedCropName, apiKey);
        isDataFromToday = false;
      } catch {
        console.warn("Yesterday's data also failed.");
      }
    }

    if (!data?.records?.length) {
      return NextResponse.json({
        records: [],
        fromToday: false,
        message: 'No market data available currently.'
      });
    }

    const formattedRecords = data.records.map((record: any) => ({
      market: record.market,
      price: `₹ ${record.modal_price} / Quintal`
    }));

    return NextResponse.json({
      records: formattedRecords,
      fromToday: isDataFromToday
    });

  } catch (error) {
    console.error("Market Prices API Error:", error);

    // DO NOT crash your UI
    return NextResponse.json({
      records: [],
      fromToday: false,
      message: 'Market API temporarily unavailable.'
    });
  }
}
