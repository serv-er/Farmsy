import { NextResponse } from "next/server";
import clientPromise from "../../../lib/mongodb";

export async function GET() {

  try {

    const client = await clientPromise;
    const db = client.db("FarmEasyDB");

    const collection = db.collection("marketplace_listings");

    const listings = [

      {
        crop: "Wheat",
        title: "HD-2967 Certified Wheat Seeds",
        category: "buy",
        subCategory: "seed",
        price: "₹55 per kg",
        quantityAvailable: "500 kg",
        sellerName: "UP Government Seed Store",
        sellerType: "Government",
        location: "Lucknow, Uttar Pradesh",
        contactPhone: "+91 9456781234",
        description:
          "Certified HD-2967 wheat seeds with high germination rate and excellent yield performance.",
        imageUrl:
          "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b",
        createdAt: new Date()
      },

      {
        crop: "Wheat",
        title: "Urea Fertilizer 45kg Bag",
        category: "buy",
        subCategory: "fertilizer",
        price: "₹270 per bag",
        quantityAvailable: "200 bags",
        sellerName: "Kisan Fertilizer Center",
        sellerType: "Retailer",
        location: "Barabanki, Uttar Pradesh",
        contactPhone: "+91 9123456789",
        description:
          "Government approved nitrogen fertilizer for faster crop growth.",
        imageUrl:
          "https://images.unsplash.com/photo-1625246333195-78d9c38ad449",
        createdAt: new Date()
      },

      {
        crop: "All",
        title: "Mahindra 575 DI Tractor Rental",
        category: "rent",
        subCategory: "machinery",
        price: "₹800 per hour",
        quantityAvailable: "Available daily",
        sellerName: "Raj Tractor Services",
        sellerType: "Machinery Provider",
        location: "Sitapur, Uttar Pradesh",
        contactPhone: "+91 9876543210",
        description:
          "Powerful tractor available for ploughing, sowing, rotavator and transport.",
        imageUrl:
          "https://images.unsplash.com/photo-1592982537447-7440770cbfc9",
        createdAt: new Date()
      },

      {
        crop: "Wheat",
        title: "Wheat Buyer Offering ₹2400/Quintal",
        category: "sell",
        subCategory: "buyer",
        price: "₹2400 per quintal",
        quantityRequired: "500 quintal",
        sellerName: "Sharma Grain Traders",
        sellerType: "Verified Buyer",
        location: "Lucknow Mandi",
        contactPhone: "+91 9988776655",
        description:
          "Direct mandi buyer offering instant payment and best market rate.",
        imageUrl:
          "https://images.unsplash.com/photo-1601597111158-2fceff292cdc",
        createdAt: new Date()
      },

      {
        crop: "Sunflower",
        title: "Hybrid Sunflower Seeds Pioneer",
        category: "buy",
        subCategory: "seed",
        price: "₹450 per kg",
        quantityAvailable: "100 kg",
        sellerName: "AgroSeed Pvt Ltd",
        sellerType: "Company",
        location: "Kanpur, Uttar Pradesh",
        contactPhone: "+91 9012345678",
        description:
          "Premium hybrid sunflower seeds with high oil yield.",
        imageUrl:
          "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
        createdAt: new Date()
      }

    ];

    let inserted = 0;
    let updated = 0;

    for (const item of listings) {

      const result = await collection.updateOne(
        {
          title: item.title,
          sellerName: item.sellerName
        },
        {
          $set: item
        },
        {
          upsert: true
        }
      );

      if (result.upsertedCount > 0) inserted++;
      if (result.modifiedCount > 0) updated++;

    }

    return NextResponse.json({
      success: true,
      inserted,
      updated,
      total: listings.length
    });

  }
  catch (error) {

    console.error("Marketplace seed error:", error);

    return NextResponse.json({
      success: false,
      error: "Marketplace seed failed"
    }, { status: 500 });

  }

}