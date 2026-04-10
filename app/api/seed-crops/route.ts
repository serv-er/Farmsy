import { NextResponse } from "next/server";
import clientPromise from '../../../lib/mongodb';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("FarmEasyDB");
    const collection = db.collection("crop_templates");

    // // Prevent duplicate seeding
    // const existing = await collection.countDocuments();
    // if (existing > 0) {
    //   return NextResponse.json({
    //     message: "Crop templates already exist. Seeding skipped."
    //   });
    // }

    const crops = [
     {
  "name": "Wheat",
  "season": "Rabi",
  "durationDays": 120,
  "idealSowingMonths": ["October", "November"],
  "soilType": "Loamy, well-drained soil",
  "optimalPH": "6.0 - 7.5",
  "waterRequirement": "Medium",
  "seedRatePerAcre": "40-50 kg",
  "expectedYieldPerAcre": "18-22 Quintal",
  "avgMarketPriceRange": "₹2000-2500 per Quintal",
  "estimatedCostPerAcre": "₹18,000 - ₹25,000",

  "stages": [
    {
      "name": "Germination",
      "startDay": 0,
      "endDay": 14,
      "keyActions": [
        "Seed treatment with fungicide",
        "Light irrigation after sowing",
        "Monitor sprouting"
      ]
    },
    {
      "name": "Tillering",
      "startDay": 15,
      "endDay": 40,
      "keyActions": [
        "First irrigation (Day 21)",
        "Apply Urea 25kg/acre",
        "Weed removal"
      ]
    },
    {
      "name": "Stem Elongation",
      "startDay": 41,
      "endDay": 60,
      "keyActions": [
        "Second irrigation",
        "DAP 20kg/acre"
      ]
    },
    {
      "name": "Flowering",
      "startDay": 61,
      "endDay": 80,
      "keyActions": [
        "Monitor for rust disease",
        "Spray fungicide if needed"
      ]
    },
    {
      "name": "Grain Filling",
      "startDay": 81,
      "endDay": 100,
      "keyActions": [
        "Third irrigation",
        "Avoid waterlogging"
      ]
    },
    {
      "name": "Harvest",
      "startDay": 101,
      "endDay": 120,
      "keyActions": [
        "Stop irrigation 10 days before harvest",
        "Harvest when grains harden"
      ]
    }
  ],

  "irrigationDays": [21, 45, 65, 90],

  "fertilizerPlan": [
    { "day": 20, "type": "Urea", "quantity": "25kg/acre" },
    { "day": 45, "type": "DAP", "quantity": "20kg/acre" }
  ],

  "commonPests": [
    { "name": "Rust", "stage": "Flowering", "solution": "Spray fungicide" }
  ],

  "machineryRequired": [
    "Tractor",
    "Seed Drill",
    "Sprayer",
    "Harvester"
  ]
}
,
   {
  "name": "Paddy",
  "season": "Kharif",
  "durationDays": 140,
  "idealSowingMonths": ["June", "July"],
  "soilType": "Clayey soil with water retention",
  "optimalPH": "5.5 - 7.0",
  "waterRequirement": "High",
  "seedRatePerAcre": "8-10 kg (nursery method)",
  "expectedYieldPerAcre": "20-25 Quintal",
  "avgMarketPriceRange": "₹1800-2200 per Quintal",
  "estimatedCostPerAcre": "₹25,000 - ₹35,000",

  "stages": [
    {
      "name": "Nursery Preparation",
      "startDay": 0,
      "endDay": 20,
      "keyActions": [
        "Prepare nursery bed",
        "Seed soaking",
        "Fertilizer application"
      ]
    },
    {
      "name": "Transplanting",
      "startDay": 21,
      "endDay": 30,
      "keyActions": [
        "Transplant seedlings",
        "Maintain water level"
      ]
    },
    {
      "name": "Tillering",
      "startDay": 31,
      "endDay": 60,
      "keyActions": [
        "Nitrogen application",
        "Weed control"
      ]
    },
    {
      "name": "Panicle Initiation",
      "startDay": 61,
      "endDay": 90,
      "keyActions": [
        "Apply potash fertilizer",
        "Monitor pests"
      ]
    },
    {
      "name": "Grain Filling",
      "startDay": 91,
      "endDay": 120,
      "keyActions": [
        "Maintain water",
        "Avoid flooding"
      ]
    },
    {
      "name": "Harvest",
      "startDay": 121,
      "endDay": 140,
      "keyActions": [
        "Drain water",
        "Harvest at golden stage"
      ]
    }
  ],

  "irrigationSchedule": "Continuous shallow flooding",

  "fertilizerPlan": [
    { "day": 25, "type": "Urea", "quantity": "30kg/acre" }
  ],

  "commonPests": [
    { "name": "Stem Borer", "solution": "Chlorantraniliprole spray" }
  ],

  "machineryRequired": [
    "Tractor",
    "Paddy Transplanter",
    "Sprayer",
    "Harvester"
  ]
}
,
        {
  "name": "Mustard",
  "season": "Rabi",
  "durationDays": 100,
  "idealSowingMonths": ["October"],
  "soilType": "Well-drained sandy loam",
  "optimalPH": "6.0 - 7.5",
  "waterRequirement": "Low-Medium",
  "seedRatePerAcre": "2-3 kg",
  "expectedYieldPerAcre": "8-12 Quintal",
  "avgMarketPriceRange": "₹5000-6000 per Quintal",
  "estimatedCostPerAcre": "₹15,000 - ₹20,000",

  "stages": [
    {
      "name": "Germination",
      "startDay": 0,
      "endDay": 10,
      "keyActions": [
        "Light irrigation",
        "Check plant density"
      ]
    },
    {
      "name": "Vegetative",
      "startDay": 11,
      "endDay": 40,
      "keyActions": [
        "Weeding",
        "Urea application"
      ]
    },
    {
      "name": "Flowering",
      "startDay": 41,
      "endDay": 70,
      "keyActions": [
        "Pest monitoring",
        "Avoid excess water"
      ]
    },
    {
      "name": "Pod Formation",
      "startDay": 71,
      "endDay": 90,
      "keyActions": [
        "Light irrigation"
      ]
    },
    {
      "name": "Harvest",
      "startDay": 91,
      "endDay": 100,
      "keyActions": [
        "Harvest when pods turn yellow"
      ]
    }
  ],

  "irrigationDays": [25, 50, 75],

  "fertilizerPlan": [
    { "day": 20, "type": "Urea", "quantity": "20kg/acre" }
  ],

  "commonPests": [
    { "name": "Aphids", "solution": "Imidacloprid spray" }
  ],

  "machineryRequired": [
    "Tractor",
    "Seed Drill",
    "Sprayer"
  ]
},
{
  "name": "Groundnut",
  "season": "Kharif",
  "durationDays": 115,
  "idealSowingMonths": ["June"],
  "soilType": "Sandy loam",
  "waterRequirement": "Low-Medium",
  "seedRatePerAcre": "30 kg",
  "expectedYieldPerAcre": "15-20 Quintal",
  "stages": [
    { "name": "Germination", "startDay": 0, "endDay": 10 },
    { "name": "Vegetative", "startDay": 11, "endDay": 40 },
    { "name": "Flowering", "startDay": 41, "endDay": 70 },
    { "name": "Pod Development", "startDay": 71, "endDay": 100 },
    { "name": "Harvest", "startDay": 101, "endDay": 115 }
  ]
},
{
  "name": "Bajra",
  "season": "Kharif",
  "durationDays": 85,
  "idealSowingMonths": ["June"],
  "soilType": "Sandy soil",
  "waterRequirement": "Low",
  "seedRatePerAcre": "4 kg",
  "expectedYieldPerAcre": "8-10 Quintal",
  "stages": [
    { "name": "Germination", "startDay": 0, "endDay": 7 },
    { "name": "Vegetative", "startDay": 8, "endDay": 40 },
    { "name": "Flowering", "startDay": 41, "endDay": 60 },
    { "name": "Harvest", "startDay": 61, "endDay": 85 }
  ]
},
{
  "name": "Cotton",
  "season": "Kharif",
  "durationDays": 160,
  "idealSowingMonths": ["May", "June"],
  "soilType": "Black soil",
  "optimalPH": "6.0 - 8.0",
  "waterRequirement": "Medium",
  "seedRatePerAcre": "1.5 kg",
  "expectedYieldPerAcre": "8-12 Quintal",
  "estimatedCostPerAcre": "₹35,000 - ₹50,000",
  "stages": [
    { "name": "Germination", "startDay": 0, "endDay": 10 },
    { "name": "Vegetative", "startDay": 11, "endDay": 60 },
    { "name": "Flowering", "startDay": 61, "endDay": 100 },
    { "name": "Boll Formation", "startDay": 101, "endDay": 140 },
    { "name": "Harvest", "startDay": 141, "endDay": 160 }
  ]
}
,
{
  "name": "Potato",
  "season": "Rabi",
  "durationDays": 100,
  "idealSowingMonths": ["October"],
  "soilType": "Sandy loam",
  "optimalPH": "5.5 - 6.5",
  "waterRequirement": "Medium",
  "seedRatePerAcre": "8-10 Quintal",
  "expectedYieldPerAcre": "80-120 Quintal",
  "estimatedCostPerAcre": "₹50,000 - ₹80,000",
  "stages": [
    { "name": "Sprouting", "startDay": 0, "endDay": 15 },
    { "name": "Vegetative", "startDay": 16, "endDay": 40 },
    { "name": "Tuber Formation", "startDay": 41, "endDay": 80 },
    { "name": "Harvest", "startDay": 81, "endDay": 100 }
  ]
}
,
{
  "name": "Onion",
  "season": "Rabi",
  "durationDays": 110,
  "idealSowingMonths": ["October", "November"],
  "soilType": "Well-drained soil",
  "optimalPH": "6.0 - 7.5",
  "waterRequirement": "Medium",
  "seedRatePerAcre": "4 kg",
  "expectedYieldPerAcre": "100-150 Quintal",
  "estimatedCostPerAcre": "₹40,000 - ₹70,000",
  "stages": [
    { "name": "Nursery", "startDay": 0, "endDay": 30 },
    { "name": "Transplanting", "startDay": 31, "endDay": 40 },
    { "name": "Bulb Formation", "startDay": 41, "endDay": 90 },
    { "name": "Harvest", "startDay": 91, "endDay": 110 }
  ]
}
,
{
  "name": "Tomato",
  "season": "All",
  "durationDays": 120,
  "idealSowingMonths": ["July", "October"],
  "soilType": "Loamy soil",
  "optimalPH": "6.0 - 7.0",
  "waterRequirement": "Medium",
  "seedRatePerAcre": "100g (nursery)",
  "expectedYieldPerAcre": "200-250 Quintal",
  "estimatedCostPerAcre": "₹60,000 - ₹90,000",
  "stages": [
    { "name": "Nursery", "startDay": 0, "endDay": 25 },
    { "name": "Transplanting", "startDay": 26, "endDay": 35 },
    { "name": "Vegetative", "startDay": 36, "endDay": 60 },
    { "name": "Flowering", "startDay": 61, "endDay": 80 },
    { "name": "Harvest", "startDay": 81, "endDay": 120 }
  ]
}
,
{
  "name": "Okra",
  "season": "Kharif",
  "durationDays": 90,
  "idealSowingMonths": ["June", "July"],
  "soilType": "Well-drained sandy loam",
  "optimalPH": "6.0 - 7.0",
  "waterRequirement": "Medium",
  "seedRatePerAcre": "3-4 kg",
  "expectedYieldPerAcre": "40-50 Quintal",
  "estimatedCostPerAcre": "₹30,000 - ₹45,000",
  "stages": [
    { "name": "Germination", "startDay": 0, "endDay": 7 },
    { "name": "Vegetative", "startDay": 8, "endDay": 30 },
    { "name": "Flowering", "startDay": 31, "endDay": 50 },
    { "name": "Fruiting", "startDay": 51, "endDay": 80 },
    { "name": "Harvest", "startDay": 60, "endDay": 90 }
  ],
  "irrigationDays": [15, 30, 45, 60]
}
,
{
  "name": "Summer Moong",
  "season": "Zaid",
  "durationDays": 65,
  "idealSowingMonths": ["March", "April"],
  "soilType": "Well-drained loamy soil",
  "optimalPH": "6.0 - 7.5",
  "waterRequirement": "Low",
  "seedRatePerAcre": "8-10 kg",
  "expectedYieldPerAcre": "5-7 Quintal",
  "estimatedCostPerAcre": "₹12,000 - ₹18,000",
  "stages": [
    { "name": "Germination", "startDay": 0, "endDay": 7 },
    { "name": "Vegetative", "startDay": 8, "endDay": 30 },
    { "name": "Flowering", "startDay": 31, "endDay": 50 },
    { "name": "Harvest", "startDay": 51, "endDay": 65 }
  ],
  "irrigationDays": [15, 35]
}
,{
  "name": "Sunflower",
  "season": "Zaid",
  "durationDays": 95,
  "idealSowingMonths": ["February", "March"],
  "soilType": "Sandy loam",
  "optimalPH": "6.0 - 7.5",
  "waterRequirement": "Low-Medium",
  "seedRatePerAcre": "2 kg",
  "expectedYieldPerAcre": "8-12 Quintal",
  "estimatedCostPerAcre": "₹18,000 - ₹25,000",
  "stages": [
    { "name": "Germination", "startDay": 0, "endDay": 10 },
    { "name": "Vegetative", "startDay": 11, "endDay": 40 },
    { "name": "Flowering", "startDay": 41, "endDay": 65 },
    { "name": "Seed Development", "startDay": 66, "endDay": 85 },
    { "name": "Harvest", "startDay": 86, "endDay": 95 }
  ],
  "irrigationDays": [20, 45, 70]
}
,
{
  "name": "Maize",
  "season": "Kharif",
  "durationDays": 110,
  "idealSowingMonths": ["June", "July"],
  "soilType": "Well-drained loamy soil",
  "optimalPH": "5.5 - 7.5",
  "waterRequirement": "Medium",
  "seedRatePerAcre": "8-10 kg",
  "expectedYieldPerAcre": "20-30 Quintal",
  "estimatedCostPerAcre": "₹20,000 - ₹30,000",
  "stages": [
    { "name": "Germination", "startDay": 0, "endDay": 10 },
    { "name": "Vegetative", "startDay": 11, "endDay": 40 },
    { "name": "Tasseling", "startDay": 41, "endDay": 70 },
    { "name": "Grain Filling", "startDay": 71, "endDay": 100 },
    { "name": "Harvest", "startDay": 101, "endDay": 110 }
  ],
  "irrigationDays": [20, 45, 70],
  "fertilizerPlan": [
    { "day": 20, "type": "Urea", "quantity": "30kg/acre" }
  ]
}




      
    ];

    let inserted = 0;
    let updated = 0;

    for (const crop of crops) {
      const result = await collection.updateOne(
        { name: crop.name },   // match by name
        { $set: crop },        // update entire crop object
        { upsert: true }       // insert if not exists
      );

      if (result.upsertedCount > 0) inserted++;
      if (result.modifiedCount > 0) updated++;
    }

    return NextResponse.json({
      success: true,
      inserted,
      updated,
      totalProcessed: crops.length
    });


  } catch (error) {
    console.error("Seed Error:", error);
    return NextResponse.json( 
      { error: "Failed to seed crops" },
      { status: 500 }
    );
  }
}
