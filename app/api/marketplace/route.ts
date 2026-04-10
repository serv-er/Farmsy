import { NextResponse } from "next/server";
import clientPromise from "../../../lib/mongodb";

export async function GET() {
  try {

    const client = await clientPromise;
    const db = client.db("FarmEasyDB");

    const listings = await db
      .collection("marketplace_listings")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(listings);

  } catch (error) {

    console.error("Marketplace fetch error:", error);

    return NextResponse.json(
      { error: "Failed to fetch marketplace listings" },
      { status: 500 }
    );

  }
}