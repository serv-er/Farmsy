import { NextResponse } from 'next/server';
import { getJson } from "serpapi";
import * as cheerio from 'cheerio';
import { GoogleGenAI } from "@google/genai";
import clientPromise from '../../../../lib/mongodb';

// Helper function to scrape and clean webpage content
async function scrapeUrl(url: string) {
  try {
    const response = await fetch(url);
    const html = await response.text();
    const $ = cheerio.load(html);
    $('script, style, nav, footer, header').remove();
    const mainContent = $('body').text().replace(/\s\s+/g, ' ').trim();
    return mainContent.slice(0, 8000);
  } catch (error) {
    console.error(`Failed to scrape ${url}`, error);
    return null;
  }
}

// AI analysis
async function analyzeContentWithAI(content: string) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.error("Missing GEMINI_API_KEY");
      return null;
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const prompt = `
Analyze the following text from an Indian government or news website about an agricultural scheme.

Extract the following details into a structured JSON object:

{
 "name": "",
 "description": "",
 "applicationPeriod": "",
 "benefits": [],
 "documents": [],
 "howToApply": "",
 "link": "",
 "keywords": []
}

Rules:
- If any field is missing, return "Not specified"
- keywords must be lowercase
- Return ONLY JSON

Text to analyze:
${content}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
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
      console.error("AI did not return valid JSON:", text);
      return null;
    }

    const json = JSON.parse(text.substring(start, end + 1));
    return json;

  } catch (error) {
    console.error("AI Analysis failed:", error);
    return null;
  }
}

export async function GET() {
  try {
    console.log("🤖 [Scheme Agent] Starting daily run...");
    
    const searchResults = await getJson({
      engine: "google",
      q: "latest agriculture schemes for farmers in india site:gov.in",
      api_key: process.env.SERPAPI_API_KEY,
    });

    const urls =
      searchResults.organic_results?.slice(0, 3).map((res: { link: string }) => res.link) || [];

    const client = await clientPromise;
    const db = client.db("FarmEasyDB");
    const schemesCollection = db.collection("schemes");

    for (const url of urls) {
      const content = await scrapeUrl(url);
      if (!content) continue;

      const schemeData = await analyzeContentWithAI(content);
      
      if (schemeData && schemeData.name && schemeData.name !== "Not specified") {
        schemeData.link = url;
        schemeData.lastUpdated = new Date();

        await schemesCollection.updateOne(
          { name: schemeData.name },
          { $set: schemeData },
          { upsert: true }
        );

        console.log(`🤖 [Scheme Agent] Processed: ${schemeData.name}`);
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: `Scheme discovery complete. Processed ${urls.length} sources.` 
    });

  } catch (error) {
    console.error('[Scheme Agent] Error:', error);
    return NextResponse.json(
      { error: 'Failed to run discovery agent.' },
      { status: 500 }
    );
  }
}