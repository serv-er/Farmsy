'use client';

import { useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import axios from 'axios';

// ✅ Types
interface LocationData {
  location: {
    type: 'Point';
    coordinates: [number, number];
  };
  address: string;
}

interface StepLocationProps {
  onNextStep: (locationData: LocationData) => void;
}

export const Step_Location = ({ onNextStep }: StepLocationProps) => {

  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const [error, setError] = useState('');
  const [detectedAddress, setDetectedAddress] = useState('');

  const handleDetectLocation = () => {
    setStatus('loading');
    setError('');

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      setStatus('idle');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const response = await axios.post('/api/location/reverse-geocode', {
            latitude,
            longitude,
          });

          const data = response.data;

          if (data && data.display_name) {
            const address: string = data.display_name;

            setDetectedAddress(address);
            setStatus('success');

            setTimeout(() => {
              onNextStep({
                location: {
                  type: 'Point',
                  coordinates: [longitude, latitude],
                },
                address,
              });
            }, 2000);

          } else {
            throw new Error('Could not determine address from coordinates.');
          }

        } catch (err: unknown) {
          console.error(err);

          let message = 'Failed to fetch address. Please check your connection.';

          if (err instanceof Error) {
            message = err.message;
          }

          setError(message);
          setStatus('idle');
        }
      },
      () => {
        setError('Location permission denied. Please enable it in your browser.');
        setStatus('idle');
      }
    );
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', minHeight: '200px' }}>
      
      {status === 'idle' && (
        <>
          <Typography sx={{ mb: 3 }}>
            To give you the best recommendations, we need to know where your farm is located.
          </Typography>

          <Button
            variant="contained"
            size="large"
            startIcon={<MyLocationIcon />}
            onClick={handleDetectLocation}
          >
            Detect My Farm&apos;s Location
          </Button>

          {error && (
            <Typography color="error" sx={{ mt: 2 }}>
              {error}
            </Typography>
          )}
        </>
      )}

      {status === 'loading' && (
        <>
          <CircularProgress sx={{ mb: 3 }} />
          <Typography>Pinpointing your farm...</Typography>
        </>
      )}

      {status === 'success' && (
        <>
          <CheckCircleIcon sx={{ fontSize: 60, color: 'success.main', mb: 2 }} />
          <Typography variant="h6">Location Locked!</Typography>
          <Typography color="text.secondary">{detectedAddress}</Typography>
        </>
      )}

    </Box>
  );
};