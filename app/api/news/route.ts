import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// ✅ Zod schemas (runtime validation)
const ArticleSchema = z.object({
  title: z.string().nullable().optional(),
  url: z.string().url().nullable().optional(),
  urlToImage: z.string().url().nullable().optional(),
  publishedAt: z.string().nullable().optional(),
  source: z.object({
    name: z.string().nullable().optional()
  }).optional()
});

const NewsApiResponseSchema = z.object({
  status: z.string(),
  articles: z.array(ArticleSchema).optional(),
  message: z.string().optional()
});

// ✅ Types from schema
type NewsApiResponse = z.infer<typeof NewsApiResponseSchema>;

export async function GET(req: NextRequest) {
  try {
    const cropName = req.nextUrl.searchParams.get('crop');

    if (!cropName) {
      return NextResponse.json(
        { error: 'Crop name is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.NEWS_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Missing NEWS_API_KEY' },
        { status: 500 }
      );
    }

    const query = `"${cropName}" AND (farming OR agriculture OR prices OR subsidy OR mandi) AND india`;

    const toDate = new Date().toISOString().slice(0, 10);
    const fromDate = new Date(
      new Date().setMonth(new Date().getMonth() - 1)
    ).toISOString().slice(0, 10);

    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(
      query
    )}&from=${fromDate}&to=${toDate}&language=en&sortBy=relevancy&apiKey=${apiKey}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const json = await response.json();

    // ✅ Runtime validation
    const parsed = NewsApiResponseSchema.safeParse(json);

    if (!parsed.success) {
      console.error("Invalid News API response", parsed.error);
      return NextResponse.json([]);
    }

    const data: NewsApiResponse = parsed.data;

    if (data.status !== 'ok' || !data.articles) {
      return NextResponse.json([]);
    }

    // ✅ Safe formatting (no any, no crashes)
    const formattedArticles = data.articles.slice(0, 5).map((article) => ({
      title: article.title || "No title available",
      source: article.source?.name || "Unknown source",
      url: article.url || "#",
      imageUrl: article.urlToImage || null,
      publishedAt: article.publishedAt
        ? new Date(article.publishedAt).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short'
          })
        : "Unknown date",
    }));

    return NextResponse.json(formattedArticles);

  } catch (error) {
    console.error("News API Error:", error);

    // ✅ Never break UI
    return NextResponse.json([]);
  }
}