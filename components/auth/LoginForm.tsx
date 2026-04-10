'use client'; // This marks the component as a Client Component in Next.js

import { useState } from 'react';
import { Box, Typography, TextField, Button, CircularProgress, Alert } from '@mui/material';
import { useForm, SubmitHandler } from 'react-hook-form';

// Define the shape of our form data
interface IFormInput {
  phoneNumber: string;
}

export const LoginFlow = () => {
  // State for loading, errors, and which step we're on (phone or OTP)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showOtp, setShowOtp] = useState(false);

  // React Hook Form for easy form handling and validation
  const { register, handleSubmit, formState: { errors } } = useForm<IFormInput>();

  // This function will be called when the user submits their phone number
  const handleSendOtp: SubmitHandler<IFormInput> = async (data) => {
    setLoading(true);
    setError('');
    console.log('Sending OTP to:', data.phoneNumber);

    // --- FAKE API CALL (to be replaced later) ---
    // We'll simulate a 1-second network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    // In a real app, you would make an axios.post('/api/auth/send-otp', data) call here.

    // On successful API call, we'll show the OTP field
    setLoading(false);
    setShowOtp(true);
  };

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 400,
        display: 'flex',
        flexDirection: 'column',
        gap: 2, // Adds space between elements
      }}
    >
      <Typography variant="h5" component="h1" sx={{ textAlign: 'center', fontWeight: 'bold' }}>
        {showOtp ? 'Enter OTP' : 'Welcome to FarmEasy'}
      </Typography>
      <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.secondary', mb: 2 }}>
        {showOtp ? 'We sent a code to your mobile.' : 'Enter your mobile number to begin.'}
      </Typography>

      {!showOtp ? (
        <form onSubmit={handleSubmit(handleSendOtp)}>
          <TextField
            fullWidth
            label="10-Digit Mobile Number"
            variant="outlined"
            type="tel"
            // Use register from react-hook-form for validation
            {...register('phoneNumber', { 
              required: 'Mobile number is required', 
              pattern: {
                value: /^[6-9]\d{9}$/,
                message: 'Please enter a valid Indian mobile number'
              }
            })}
            // Display validation errors
            error={!!errors.phoneNumber}
            helperText={errors.phoneNumber?.message}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ mt: 2, py: 1.5 }} // mt = margin-top, py = padding-y
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Send OTP'}
          </Button>
        </form>
      ) : (
        // We will build the OTP input component here in the next step
        <Typography sx={{ textAlign: 'center', my: 4 }}>
          OTP Input will go here.
        </Typography>
      )}

      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
    </Box>
  );
};