'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  InputAdornment,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  CircularProgress
} from '@mui/material';
import { SelectChangeEvent } from '@mui/material/Select';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SensorsIcon from '@mui/icons-material/Sensors';

// ✅ Types
interface FarmDetailsData {
  landSize: string;
  landUnit: 'acre' | 'bigha';
  soilType: string;
  investmentLevel: 'Low' | 'Medium' | 'High';
  nitrogen?: string;
  phosphorus?: string;
  potassium?: string;
  ph?: string;
}

interface StepFarmDetailsProps {
  onNextStep: (detailsData: FarmDetailsData) => void;
}
type FormState = FarmDetailsData;

export const Step_FarmDetails = ({ onNextStep }: StepFarmDetailsProps) => {

  const [formData, setFormData] = useState<FormState>({
    landSize: '',
    landUnit: 'bigha',
    soilType: '',
    investmentLevel: '' as 'Low' | 'Medium' | 'High',
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    ph: '',
  });

  const [deviceStatus, setDeviceStatus] = useState<'scanning' | 'detected'>('scanning');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDeviceStatus('detected');

      setFormData(prev => ({
        ...prev,
        nitrogen: '135',
        phosphorus: '65',
        potassium: '80',
        ph: '7.2',
      }));
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  // ✅ Typed handlers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSelectChange = (e: SelectChangeEvent) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleInvestmentChange = (
    _event: React.MouseEvent<HTMLElement>,
    newInvestment: 'Low' | 'Medium' | 'High' | null
  ) => {
    if (newInvestment !== null) {
      setFormData(prev => ({
        ...prev,
        investmentLevel: newInvestment
      }));
    }
  };

  const isFormValid =
    formData.landSize &&
    formData.soilType &&
    formData.investmentLevel;

  const handleSubmit = () => {
    if (isFormValid) {
      onNextStep(formData);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      
      <Typography variant="h6" sx={{ textAlign: 'center', mb: 1 }}>
        Tell us about your farm
      </Typography>

      {/* Device UI */}
      <Box sx={{ mb: 2 }}>
        {deviceStatus === 'scanning' ? (
          <Alert icon={<CircularProgress size={20} />} severity="info">
            Scanning for FarmEasy SoilSense™ device...
          </Alert>
        ) : (
          <Alert icon={<SensorsIcon />} severity="success">
            Device detected! Soil nutrient data has been auto-filled.
          </Alert>
        )}
      </Box>

      {/* Basic Details */}
      <Box sx={{ display: 'flex', gap: 2 }}>
        <TextField
          name="landSize"
          label="Land Size"
          type="number"
          value={formData.landSize}
          onChange={handleInputChange}
          fullWidth
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                {formData.landUnit}
              </InputAdornment>
            )
          }}
        />

        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel>Unit</InputLabel>
          <Select
            name="landUnit"
            value={formData.landUnit}
            label="Unit"
            onChange={handleSelectChange}
          >
            <MenuItem value="bigha">Bigha (बीघा)</MenuItem>
            <MenuItem value="acre">Acre (एकड़)</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <FormControl fullWidth>
        <InputLabel>Soil Type</InputLabel>
        <Select
          name="soilType"
          value={formData.soilType}
          label="Soil Type"
          onChange={handleSelectChange}
        >
          <MenuItem value="Alluvial Soil">Alluvial Soil (जलोढ़ मिट्टी)</MenuItem>
          <MenuItem value="Sandy Loam Soil">Sandy Loam Soil (रेतीली दोमट मिट्टी)</MenuItem>
          <MenuItem value="Clayey Soil">Clayey Soil (चिकनी मिट्टी)</MenuItem>
        </Select>
      </FormControl>

      <Box>
        <Typography color="text.secondary" sx={{ mb: 1 }}>
          Investment Capacity (निवेश क्षमता)
        </Typography>

        <ToggleButtonGroup
          color="primary"
          value={formData.investmentLevel}
          exclusive
          onChange={handleInvestmentChange}
          fullWidth
        >
          <ToggleButton value="Low">Low (कम)</ToggleButton>
          <ToggleButton value="Medium">Medium (मध्यम)</ToggleButton>
          <ToggleButton value="High">High (अधिक)</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Advanced */}
      <Accordion
        defaultExpanded
        sx={{
          boxShadow: 0,
          border: '1px solid #e0e0e0',
          '&:before': { display: 'none' }
        }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography>Advanced Soil Details</Typography>
        </AccordionSummary>

        <AccordionDetails sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField label="Nitrogen (N) - kg/ha" name="nitrogen" value={formData.nitrogen} InputProps={{ readOnly: true }} />
          <TextField label="Phosphorus (P) - kg/ha" name="phosphorus" value={formData.phosphorus} InputProps={{ readOnly: true }} />
          <TextField label="Potassium (K) - kg/ha" name="potassium" value={formData.potassium} InputProps={{ readOnly: true }} />
          <TextField label="Soil pH" name="ph" value={formData.ph} InputProps={{ readOnly: true }} />
        </AccordionDetails>
      </Accordion>

      <Button
        variant="contained"
        size="large"
        onClick={handleSubmit}
        disabled={!isFormValid}
        sx={{ mt: 2 }}
      >
        Get My AI Crop Plan
      </Button>

    </Box>
  );
};