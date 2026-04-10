import { NextResponse } from 'next/server';
import { getJson } from "serpapi";
import cheerio from 'cheerio';
import { GoogleGenerativeAI } from '@google/generative-ai';
import clientPromise from '@/lib/mongodb';

const genAI = new GoogleGenerativeAI(process.env.VITE_GEMINI_API_KEY as string);

// This function fetches and cleans the text content of a webpage
async function scrapeUrl(url: string) {
    try {
        const response = await fetch(url);
        const html = await response.text();
        const $ = cheerio.load(html);
        $('script, style, nav, footer, header').remove();
        const mainContent = $('body').text().replace(/\s\s+/g, ' ').trim();
        return mainContent.slice(0, 8000); // Limit to ~8k characters to stay within context limits
    } catch (error) {
        console.error(`Failed to scrape ${url}`, error);
        return null;
    }
}

// This function uses Gemini to analyze the text and extract structured data
async function analyzeContentWithAI(content: string) {
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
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
        Return ONLY the single, valid JSON object. Do not wrap it in markdown.

        Text to analyze: "${content}"
    `;
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return JSON.parse(text);
}


export async function GET() {
  try {
    console.log("🤖 [Scheme Agent] Starting daily run...");
    
    // 1. SEARCH for relevant schemes
    const searchResults = await getJson({
      engine: "google",
      q: "latest agriculture schemes for farmers in india site:gov.in",
      api_key: process.env.SERPAPI_API_KEY,
    });

    const urls = searchResults.organic_results.slice(0, 3).map((res: any) => res.link); // Analyze top 3 results

    const client = await clientPromise;
    const db = client.db("FarmEasyDB");
    const schemesCollection = db.collection("schemes");

    for (const url of urls) {
        // 2. READ the content of each page
        const content = await scrapeUrl(url);
        if (!content) continue;

        // 3. THINK and extract data with AI
        const schemeData = await analyzeContentWithAI(content);
        if (schemeData && schemeData.name) {
            schemeData.link = url; // Add the source link
            schemeData.lastUpdated = new Date();

            // 4. STORE the structured data in our database
            // Use updateOne with upsert to avoid duplicates
            await schemesCollection.updateOne(
                { name: schemeData.name },
                { $set: schemeData },
                { upsert: true }
            );
            console.log(`🤖 [Scheme Agent] Processed and saved/updated scheme: ${schemeData.name}`);
        }
    }

    return NextResponse.json({ success: true, message: `Scheme discovery complete. Processed ${urls.length} sources.` });
  } catch (error) {
    console.error('[Scheme Agent] Error:', error);
    return NextResponse.json({ error: 'Failed to run scheme discovery agent.' }, { status: 500 });
  }
}