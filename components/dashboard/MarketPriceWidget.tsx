'use client';
import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Divider,
  Alert
} from '@mui/material';
import axios from 'axios';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { useProjectStore } from '../../store/projectStore';

interface Price {
  market: string;
  price: string;
}

export const MarketPriceWidget = () => {
  const { selectedProject } = useProjectStore();

  const [prices, setPrices] = useState<Price[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fromToday, setFromToday] = useState(true);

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

    const fetchPrices = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await axios.get(`/api/market-prices?crop=${cropName}`);
        setPrices(response.data.records || []);
        setFromToday(response.data.fromToday ?? true);
      } catch (err) {
        console.error("Failed to fetch prices", err);
        setError("Could not load price data.");
      } finally {
        setLoading(false);
      }
    };

    fetchPrices();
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
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <TrendingUpIcon sx={{ mr: 1 }} color="primary" />
        <Typography variant="h6">Live Mandi Prices</Typography>
      </Box>

      <Typography variant="caption" color="text.secondary">
        For Uttar Pradesh
      </Typography>

      {error ? (
        <Alert severity="warning" sx={{ mt: 2 }}>
          {error}
        </Alert>
      ) : prices.length > 0 ? (
        <>
          {!fromToday && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mt: 1 }}
            >
          Today&apos;s data not yet available. Showing latest prices:
            </Typography>
          )}

          <List dense>
            {prices.map((price, index) => (
              <Box key={index}>
                <ListItem>
                  <ListItemText primary={price.market} />
                  <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                    {price.price}
                  </Typography>
                </ListItem>
                {index < prices.length - 1 && <Divider component="li" />}
              </Box>
            ))}
          </List>
        </>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          No recent price data found.
        </Typography>
      )}
    </Box>
  );
};
