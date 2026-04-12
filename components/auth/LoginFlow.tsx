'use client';

import { useState } from 'react';
import { Box, Typography, TextField, Button, CircularProgress, Alert } from '@mui/material';
import { useForm, SubmitHandler } from 'react-hook-form';
import axios from 'axios';
import { OtpInput } from './OtpInput';

interface IFormInput {
  phoneNumber: string;
}

export const LoginFlow = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<IFormInput>();

  const handleSendOtp: SubmitHandler<IFormInput> = async (data) => {
    setLoading(true);
    setError('');
    
    try {
      await axios.post('/api/auth/send-otp', { phoneNumber: data.phoneNumber });
      setPhoneNumber(data.phoneNumber);
      setShowOtp(true);
    } catch (apiError: unknown) {
      let message = 'Failed to send OTP. Please try again.';

      // ✅ Safe narrowing for Axios error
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
    <Box sx={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h5" component="h1" sx={{ textAlign: 'center', fontWeight: 'bold' }}>
        {showOtp ? 'Enter OTP' : 'Welcome to Agroman'}
      </Typography>

      <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.secondary', mb: 2 }}>
        {showOtp ? 'We sent a 6-digit code to your mobile.' : 'Enter your mobile number to begin.'}
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}

      {!showOtp ? (
        <form onSubmit={handleSubmit(handleSendOtp)}>
          <TextField
            fullWidth
            label="10-Digit Mobile Number"
            variant="outlined"
            type="tel"
            {...register('phoneNumber', {
              required: 'Mobile number is required',
              pattern: {
                value: /^[6-9]\d{9}$/,
                message: 'Please enter a valid Indian mobile number'
              }
            })}
            error={!!errors.phoneNumber}
            helperText={errors.phoneNumber?.message}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ mt: 2, py: 1.5 }}
          >
            {loading
              ? <CircularProgress size={24} color="inherit" />
              : 'Send OTP'}
          </Button>
        </form>
      ) : (
        <OtpInput phoneNumber={phoneNumber} />
      )}
    </Box>
  );
};