import { NextResponse } from 'next/server';
import { getJson } from "serpapi";
import * as cheerio from 'cheerio';
import { GoogleGenAI } from "@google/genai"; // Updated to use the new package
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

// Updated AI analysis using the @google/genai pattern
async function analyzeContentWithAI(content: string) {
  if (!process.env.GEMINI_API_KEY) {
    console.error("Missing GEMINI_API_KEY");
    return null;
  }

  // Initializing exactly like your diagnosis code
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  });

  const prompt = `
    Analyze the following text from an Indian government or news website about an agricultural scheme.
    Extract the following details into a structured JSON object:
    - name: The official name of the scheme.
    - description: A simple, one-sentence summary.
    - applicationPeriod: The start and end dates, or status (e.g., "All year round").
    - benefits: An array of key benefits as strings.
    - documents: An array of required documents as strings.
    - howToApply: A short description of the application process.
    - link: The original source URL.
    - keywords: An array of relevant lowercase keywords (e.g., "loan", "wheat", "insurance").

    If you cannot find a specific piece of information, set its value to "Not specified".
    Return ONLY the single, valid JSON object.
    
    Text to analyze: "${content}"
  `;

  try {
    const response: any = await ai.models.generateContent({
      model: "gemini-3-flash-preview", // Keeping your requested model
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ]
    });

    // Extracting text logic from your first snippet
    let text = response?.text || "";
    if (typeof response?.text === "function") {
       text = await response.text();
    }

    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");

    if (start === -1 || end === -1) {
      console.error("AI did not return valid JSON for scheme:", text);
      return null;
    }

    return JSON.parse(text.substring(start, end + 1));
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

    const urls = searchResults.organic_results?.slice(0, 3).map((res: any) => res.link) || [];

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

        // Upsert to avoid duplicates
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
    return NextResponse.json({ error: 'Failed to run discovery agent.' }, { status: 500 });
  }
}