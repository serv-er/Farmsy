'use client';
import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Card,
  CardMedia,
  CardContent,
  Link,
  Alert
} from '@mui/material';
import axios from 'axios';
import RssFeedIcon from '@mui/icons-material/RssFeed';
import { useProjectStore } from '../../store/projectStore';

interface Article {
  title: string;
  source: string;
  url: string;
  imageUrl: string;
  publishedAt: string;
}

export const NewsWidget = () => {
  const { selectedProject } = useProjectStore();

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedProject?.cropName) {
      setLoading(false);
      return;
    }

    let cropName: string | null = null;

    if (typeof selectedProject.cropName === 'string') {
      cropName = selectedProject.cropName;
    } else if (selectedProject.cropName?.english) {
      cropName = selectedProject.cropName.english;
    }

    if (!cropName) {
      setLoading(false);
      return;
    }

    const fetchNews = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await axios.get(`/api/news?crop=${cropName}`);
        setArticles(response.data);
      } catch (err) {
        console.error("Failed to fetch news", err);
        setError("Could not load news articles.");
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [selectedProject]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <RssFeedIcon sx={{ mr: 1 }} color="primary" />
        <Typography variant="h6">Related News</Typography>
      </Box>

      {error ? (
        <Alert severity="warning">{error}</Alert>
      ) : articles.length > 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {articles.map((article) => (
            <Link
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              key={article.title}
              sx={{ textDecoration: 'none' }}
            >
              <Card sx={{ display: 'flex', boxShadow: 0, border: '1px solid #e0e0e0' }}>
                <CardContent sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {article.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {article.source} · {article.publishedAt}
                  </Typography>
                </CardContent>

                {article.imageUrl && (
                  <CardMedia
                    component="img"
                    sx={{ width: 100, height: 80, objectFit: 'cover' }}
                    image={article.imageUrl}
                    alt={article.title}
                  />
                )}
              </Card>
            </Link>
          ))}
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          No recent news found.
        </Typography>
      )}
    </Box>
  );
};
