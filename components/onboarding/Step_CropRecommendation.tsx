'use client';
import { useState, useEffect } from 'react';
import { Box, Button, CircularProgress, Typography, Card, CardContent, CardActions, Alert, Divider } from '@mui/material';
import axios from 'axios';
import PhoneIcon from '@mui/icons-material/Phone';
import StorefrontIcon from '@mui/icons-material/Storefront';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';

// ... (interfaces are the same)
interface StepCropRecProps { farmData: any; onOnboardingComplete: (finalData: any) => void; }
interface Recommendation { cropName: any; reason: string; profitPotential: string; waterNeeds: string; }


export const Step_CropRecommendation = ({ farmData, onOnboardingComplete }: StepCropRecProps) => {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [submittingCrop, setSubmittingCrop] = useState<string | null>(null);

  // ... (useEffect is the same)
  useEffect(() => {
    const getRecommendations = async () => {
      try {
        const response = await axios.post('/api/projects/recommend', farmData);
        setRecommendations(response.data);
        setStatus('success');
      } catch (error) { setStatus('error'); }
    };
    getRecommendations();
  }, [farmData]);

  const handleSelectCrop = async (selectedCrop: Recommendation) => {
    const cropNameKey = typeof selectedCrop.cropName === 'string' ? selectedCrop.cropName : JSON.stringify(selectedCrop.cropName);
    setSubmittingCrop(cropNameKey);
    const finalOnboardingData = { ...farmData, selectedCrop: selectedCrop };
    
    try {
      await axios.post('/api/onboarding/complete', finalOnboardingData);
      onOnboardingComplete(finalOnboardingData);
      window.location.href = '/dashboard';
    } catch (error) {
      console.error("Failed to complete onboarding", error);
      setSubmittingCrop(null);
    }
  };

  // ... (loading and error states are the same)
  if (status === 'loading') {
    return ( <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', minHeight: '200px' }}> <CircularProgress sx={{ mb: 3 }} /> <Typography variant="h6">AI Mitra is analyzing your farm...</Typography> <Typography color="text.secondary">Considering local weather and market prices.</Typography> </Box> );
  }
  if (status === 'error') {
    return <Alert severity="error">Could not fetch AI recommendations. Please try again later.</Alert>
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h6" sx={{ textAlign: 'center', mb: 1 }}>Here is your personalized crop plan:</Typography>
      {recommendations.map((rec, index) => {
        const cropNameDisplay = typeof rec.cropName === 'string' ? rec.cropName : Object.values(rec.cropName).join(' / ');
        const isSubmitting = submittingCrop === (typeof rec.cropName === 'string' ? rec.cropName : JSON.stringify(rec.cropName));

        return (
          <Card key={index} variant="outlined">
            <CardContent>
              <Typography variant="h5" component="div">{cropNameDisplay}</Typography>
              <Typography sx={{ mt: 1.5 }} color="text.secondary">{rec.reason}</Typography>
              <Box sx={{ display: 'flex', gap: 4, mt: 2, mb: 2 }}>
                  <Typography variant="body2">📈 Profit: <b>{rec.profitPotential}</b></Typography>
                  <Typography variant="body2">💧 Water Needs: <b>{rec.waterNeeds}</b></Typography>
              </Box>

              {/* --- NEW: Mock "Total Solution" UI --- */}
              <Divider sx={{ my: 2 }} />

              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>Recommended Inputs (Partners)</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1}}>
                  <StorefrontIcon fontSize="small" color="action" />
                  <Typography variant="body2">Seeds: <b>Gupta Beej Bhandar (Local)</b> - <a href="tel:9876543210">Call Now</a></Typography>
                  <PhoneIcon fontSize="small" />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <StorefrontIcon fontSize="small" color="action" />
                  <Typography variant="body2">Fertilizer: <b>IFFCO Kisan Kendra</b> - <a href="tel:9876543211">Call Now</a></Typography>
                  <PhoneIcon fontSize="small" />
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box>
                 <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1}}>Estimated Investment</Typography>
                 <Typography variant="body2">Minimum: <b>₹ 15,000 / Bigha</b> (Govt. Subsidy Available)</Typography>
                 <Button startIcon={<AccountBalanceIcon />} size="small" variant="outlined" sx={{ mt: 1 }}>
                    Apply for Loan (Partner Bank)
                 </Button>
              </Box>

            </CardContent>
            <CardActions>
              <Button 
                size="medium" 
                variant="contained"
                fullWidth
                onClick={() => handleSelectCrop(rec)}
                disabled={submittingCrop !== null}
              >
   {isSubmitting ? "Saving & Building Your Plan..." : `Select & Start Project`}
                {isSubmitting && <CircularProgress size={24} sx={{ color: 'white', marginLeft: 2 }} />}
              </Button>
            </CardActions>
          </Card>
        );
      })}
    </Box>
  );
};