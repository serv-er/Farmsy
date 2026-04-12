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
      const response = await axios.post('/api/auth/verify-otp', {
        phoneNumber,
        otp
      });

      const { onboardingComplete } = response.data;

      if (onboardingComplete) {
        router.push('/dashboard');
      } else {
        router.push('/start');
      }

    } catch (apiError: unknown) {
      let message = 'Verification failed.';

      // ✅ Safe Axios error handling
      if (axios.isAxiosError(apiError)) {
        message = apiError.response?.data?.error || message;
      } else if (apiError instanceof Error) {
        message = apiError.message;
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  };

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
        inputStyle={{
          width: '2.5rem',
          height: '2.5rem',
          fontSize: '1.2rem',
          borderRadius: '8px',
          border: '1px solid #ced4da',
          textAlign: 'center',
          margin: '0 4px'
        }}
      />

      {error && (
        <Alert severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      )}

      <Button
        fullWidth
        variant="contained"
        size="large"
        disabled={loading || otp.length < 6}
        sx={{ py: 1.5 }}
        onClick={handleVerifyOtp}
      >
        {loading
          ? <CircularProgress size={24} color="inherit" />
          : 'Verify & Continue'}
      </Button>
    </Box>
  );
};