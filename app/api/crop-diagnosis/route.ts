import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY" },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const image = formData.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json(
        { error: "Image required" },
        { status: 400 }
      );
    }

    const bytes = await image.arrayBuffer();
    const base64Image = Buffer.from(bytes).toString("base64");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const prompt = `
You are an expert agricultural scientist helping Indian farmers.

First check if the image contains a crop plant or leaf.

If the image does NOT contain a crop return:

{
 "isCrop": false,
 "messageHindi": "इस फोटो में कोई फसल या पौधा दिखाई नहीं दे रहा है। कृपया फसल की पत्ती की साफ फोटो अपलोड करें।"
}

If the image DOES contain a crop return JSON in this format:

{
 "isCrop": true,
 "disease": "",
 "confidence": "",
 "severity": "",
 "descriptionEnglish": "",
 "treatmentEnglish": "",
 "preventionEnglish": "",
 "descriptionHindi": "",
 "treatmentHindi": "",
 "preventionHindi": ""
}

Rules:
- Hindi must be simple farmer-friendly Hindi.
- Do NOT mix English inside Hindi.
- Return ONLY JSON.
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: image.type,
                data: base64Image
              }
            }
          ]
        }
      ]
    });

    // ✅ SAFE TYPE HANDLING (NO any)
    const text =
      typeof response.text === "string"
        ? response.text
        : "";

    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");

    if (start === -1 || end === -1) {
      return NextResponse.json({ raw: text });
    }

    const json = JSON.parse(text.substring(start, end + 1));

    return NextResponse.json(json);

  } catch (error) {
    console.error("Diagnosis error:", error);

    return NextResponse.json(
      { error: "Diagnosis failed" },
      { status: 500 }
    );
  }
}