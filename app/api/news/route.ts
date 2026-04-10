import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const cropName = req.nextUrl.searchParams.get('crop');
    if (!cropName) {
      return NextResponse.json({ error: 'Crop name is required' }, { status: 400 });
    }

    const apiKey = process.env.NEWS_API_KEY;

    // We create a smart search query to get the most relevant articles
    const query = `"${cropName}" AND (farming OR agriculture OR prices OR subsidy OR mandi) AND india`;
    
    // Get today's date and one month ago for a relevant date range
    const toDate = new Date().toISOString().slice(0, 10);
    const fromDate = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 10);

    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&from=${fromDate}&to=${toDate}&language=en&sortBy=relevancy&apiKey=${apiKey}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== 'ok') {
        throw new Error(data.message || 'Failed to fetch news.');
    }

    // We only need a few key details for our widget
    const formattedArticles = data.articles.slice(0, 5).map((article: any) => ({
        title: article.title,
        source: article.source.name,
        url: article.url,
        imageUrl: article.urlToImage,
        publishedAt: new Date(article.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    }));

    return NextResponse.json(formattedArticles);

  } catch (error) {
    console.error("News API Error:", error);
    return NextResponse.json({ error: 'Failed to fetch news.' }, { status: 500 });
  }
}