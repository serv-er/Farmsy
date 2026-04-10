'use client';
import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Link,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  Divider,
  Button
} from '@mui/material';
import axios from 'axios';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ArticleIcon from '@mui/icons-material/Article';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useProjectStore } from '../../store/projectStore';
import { Scheme } from '../../lib/types';

export const SchemesWidget = () => {
  const { selectedProject } = useProjectStore();

  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedProject?.cropName) {
      setLoading(false);
      return;
    }

    let cropName: string | null = null;

    if (typeof selectedProject.cropName === 'string') {
      cropName = selectedProject.cropName;
    } else if (selectedProject.cropName?.english) {
      cropName = selectedProject.cropName.english;
    }

    if (!cropName) {
      setLoading(false);
      return;
    }

    const fetchSchemes = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await axios.get(`/api/schemes?crop=${cropName}`);
        setSchemes(response.data || []);
      } catch (err) {
        console.error("Failed to fetch schemes", err);
        setError("Could not load scheme data.");
      } finally {
        setLoading(false);
      }
    };

    fetchSchemes();
  }, [selectedProject]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <AccountBalanceIcon sx={{ mr: 1 }} color="primary" />
        <Typography variant="h6">Relevant Government Schemes</Typography>
      </Box>

      {error ? (
        <Alert severity="warning">{error}</Alert>
      ) : schemes.length > 0 ? (
        <Box>
          {schemes.map((scheme) => (
            <Accordion
              key={scheme.name}
              sx={{
                boxShadow: 0,
                border: '1px solid #e0e0e0',
                '&:before': { display: 'none' },
                mb: 1
              }}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography sx={{ fontWeight: 'bold' }}>
                  {scheme.name}
                </Typography>
              </AccordionSummary>

              <AccordionDetails sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Typography variant="body2">{scheme.description}</Typography>
                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <MonetizationOnIcon fontSize="small" />
                    <b>Benefits:</b>
                  </Typography>
                  <ul>
                    {scheme.benefits?.map((b, i) => (
                      <li key={i}>
                        <Typography variant="body2">{b}</Typography>
                      </li>
                    ))}
                  </ul>
                </Box>

                <Box>
                  <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ArticleIcon fontSize="small" />
                    <b>Documents Required:</b>
                  </Typography>
                  <ul>
                    {scheme.documents?.map((d, i) => (
                      <li key={i}>
                        <Typography variant="body2">{d}</Typography>
                      </li>
                    ))}
                  </ul>
                </Box>

                <Box>
                  <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AccessTimeIcon fontSize="small" />
                    <b>Application Period:</b>
                  </Typography>
                  <Typography variant="body2" sx={{ pl: 3.5 }}>
                    {scheme.applicationPeriod}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <HowToRegIcon fontSize="small" />
                    <b>How to Apply:</b>
                  </Typography>
                  <Typography variant="body2" sx={{ pl: 3.5 }}>
                    {scheme.howToApply}
                  </Typography>
                </Box>

                <Link
                  href={scheme.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ mt: 1 }}
                >
                  <Button size="small">
                    Visit Official Website
                  </Button>
                </Link>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          No specific government schemes found.
        </Typography>
      )}
    </Box>
  );
};
