import { Box, Typography, Paper } from '@mui/material';
import MicIcon from '@mui/icons-material/Mic';

export default function VoicePage() {
  return (
    <Box sx={{ textAlign: 'center', mt: 10 }}>
        <Paper sx={{ p: 4, display: 'inline-block' }}>
            <MicIcon sx={{ fontSize: 80, color: 'primary.main' }}/>
            <Typography variant="h4" sx={{ mt: 2, fontWeight: 'bold' }}>Voice Assist</Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mt: 1 }}>- Coming Soon -</Typography>
            <Typography sx={{ mt: 3, maxWidth: '600px', mx: 'auto' }}>
                We are building voice support directly into the platform. Soon, youll be able to ask AI Mitra for your daily tasks or get weather updates using just your voice, in your own language.
            </Typography>
        </Paper>
    </Box>
  );
}