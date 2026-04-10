'use client';
import { useState } from 'react';
import { Box, Typography, Stepper, Step, StepLabel } from '@mui/material';

import { Step_Location } from './Step_Location';
import { Step_FarmDetails } from './Step_FarmDetails';
import { Step_CropRecommendation } from './Step_CropRecommendation';

const steps = ['Farm Location', 'Farm Details', 'Crop Plan'];

export const OnboardingWizard = () => {
  // THE FIX: Removed the extra '=' sign here.
  const [activeStep, setActiveStep] = useState(0);
  const [farmData, setFarmData] = useState({});

  const handleNextStep = (data: any) => {
    const updatedData = { ...farmData, ...data };
    setFarmData(updatedData);
    console.log("Current Farm Data:", updatedData);
    setActiveStep(prev => prev + 1);
  };
  
  const handleOnboardingComplete = (finalData: any) => {
    // Here we would make a final API call to save the user's choices
    // e.g., axios.post('/api/onboarding/complete', finalData);
    console.log("SAVING FINAL DATA:", finalData);
  }

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return <Step_Location onNextStep={handleNextStep} />;
      case 1:
        return <Step_FarmDetails onNextStep={handleNextStep} />;
      case 2:
        return <Step_CropRecommendation farmData={farmData} onOnboardingComplete={handleOnboardingComplete} />;
      default:
        return <Typography>Welcome!</Typography>;
    }
  };

  return (
    <Box sx={{ width: '100%', maxWidth: '600px', p: { xs: 2, sm: 4 },  background: '#ffffff', borderRadius: 4, boxShadow: 3 }}>
      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
      {renderStepContent(activeStep)}
    </Box>
  );
};