'use client';

import { useState } from 'react';
import { Button, CircularProgress, Typography, Box, Alert } from '@mui/material';
import OtpInputComponent from 'react-otp-input';
import axios from 'axios';
import { useRouter } from 'next/navigation';

interface OtpInputProps {
  phoneNumber: string;
}

export const OtpInput = ({ phoneNumber }: OtpInputProps) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleVerifyOtp = async () => {
    setLoading(true);
    setError('');
    
    try {
      // The API response will now include our new flag
      const response = await axios.post('/api/auth/verify-otp', { phoneNumber, otp });
      const { onboardingComplete } = response.data;

      // --- INTELLIGENT REDIRECT ---
      if (onboardingComplete) {
        // If they have a farm, go to the dashboard
        router.push('/dashboard');
      } else {
        // If they are a new user, go to our new onboarding page
        router.push('/start');
      }

    } catch (apiError: any) {
      setError(apiError.response?.data?.error || 'Verification failed.');
      setLoading(false);
    }
  };
  
  // ... (the rest of the component's JSX is the same) ...
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'center' }}>
      <Typography>
        Enter the code sent to +91 {phoneNumber}
      </Typography>
      <OtpInputComponent
        value={otp}
        onChange={setOtp}
        numInputs={6}
        renderSeparator={<span style={{ margin: '0 4px' }}>-</span>}
        renderInput={(props) => <input {...props} />}
        containerStyle={{ justifyContent: 'center' }}
        inputStyle={{ width: '2.5rem', height: '2.5rem', fontSize: '1.2rem', borderRadius: '8px', border: '1px solid #ced4da', textAlign: 'center', margin: '0 4px' }}
      />
      {error && <Alert severity="error" sx={{ width: '100%' }}>{error}</Alert>}
      <Button fullWidth variant="contained" size="large" disabled={loading || otp.length < 6} sx={{ py: 1.5 }} onClick={handleVerifyOtp}>
        {loading ? <CircularProgress size={24} color="inherit" /> : 'Verify & Continue'}
      </Button>
    </Box>
  );
};