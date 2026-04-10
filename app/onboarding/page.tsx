'use client';
import { OnboardingWizard } from '../../components/onboarding/OnboardingWizard';
import { Box } from '@mui/material';

export default function OnboardingPage() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f4f6f8' }}>
      <OnboardingWizard />
    </Box>
  );
}