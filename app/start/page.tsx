'use client';

import { Box, Typography, Card, CardActionArea, CardContent, Grid, CircularProgress } from '@mui/material';
import SpaIcon from '@mui/icons-material/Spa';
import StorefrontIcon from '@mui/icons-material/Storefront';
import BugReportIcon from '@mui/icons-material/BugReport';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
// import axios from 'axios';

export default function StartPage() {
    const router = useRouter();
    const [loading, setLoading] = useState<string | null>(null);

    // This function will now save the user's goal before redirecting
    const handleChoice = async (goal: string, path: string) => {
        setLoading(goal);
        try {
            // We'll skip the API call for now as we don't have real user IDs yet
            // await axios.post('/api/users/set-goal', { goal });
            router.push(path);
        } catch (error) {
            console.error("Failed to set user goal", error);
            setLoading(null);
        }
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', p: 3, background: '#f4f6f8' }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, textAlign: 'center' }}>Welcome to Agroman!</Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 4, textAlign: 'center' }}>How can we help you today?</Typography>

            <Grid container spacing={4} justifyContent="center" maxWidth="lg">
                <Grid item xs={12} md={4}>
                    <Card sx={{ height: '100%' }}>
                        <CardActionArea sx={{ height: '100%', p: 3, textAlign: 'center' }} onClick={() => handleChoice('full_suite', '/onboarding')}>
                            {loading === 'full_suite' ? <CircularProgress /> : <SpaIcon sx={{ fontSize: 60, color: 'success.main' }} />}
                            <CardContent>
                                <Typography gutterBottom variant="h5" component="div" sx={{ fontWeight: 'bold' }}>Start a New Crop</Typography>
                                <Typography variant="body2" color="text.secondary">Get a full, scientific plan from soil analysis to daily schedule for a new crop.</Typography>
                            </CardContent>
                        </CardActionArea>
                    </Card>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card sx={{ height: '100%' }}>
                        <CardActionArea sx={{ height: '100%', p: 3, textAlign: 'center' }} onClick={() => handleChoice('seller', '/marketplace')}>
                            {loading === 'seller' ? <CircularProgress /> : <StorefrontIcon sx={{ fontSize: 60, color: 'primary.main' }} />}
                            <CardContent>
                                <Typography gutterBottom variant="h5" component="div" sx={{ fontWeight: 'bold' }}>Sell My Harvest</Typography>
                                <Typography variant="body2" color="text.secondary">You already have a crop? List it on our marketplace and connect directly with buyers.</Typography>
                            </CardContent>
                        </CardActionArea>
                    </Card>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card sx={{ height: '100%' }}>
                        <CardActionArea sx={{ height: '100%', p: 3, textAlign: 'center' }} onClick={() => handleChoice('diagnoser', '/diagnose')}>
                            {loading === 'diagnoser' ? <CircularProgress /> : <BugReportIcon sx={{ fontSize: 60, color: 'error.main' }} />}
                            <CardContent>
                                <Typography gutterBottom variant="h5" component="div" sx={{ fontWeight: 'bold' }}>Diagnose a Problem</Typography>
                                <Typography variant="body2" color="text.secondary">Have a pest or disease? Upload a photo and let our AI Crop Doctor find a solution.</Typography>
                            </CardContent>
                        </CardActionArea>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
}