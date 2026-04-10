'use client';

import { ProjectSelector } from '../../../components/dashboard/ProjectSelector';
import { ScheduleWidget } from '../../../components/dashboard/ScheduleWidget';
import { MarketPriceWidget} from '../../../components/dashboard/MarketPriceWidget';
import { SchemesWidget } from '../../../components/dashboard/SchemesWidget';
import { NewsWidget } from '../../../components/dashboard/NewsWidget';
import { Box, Typography, Grid, CircularProgress } from '@mui/material';
import { useProjectStore } from '../../../store/projectStore';
import { useEffect, useState } from 'react';
import axios from 'axios';

// ... (Interface Project remains the same)
interface Project { id: string; cropName: any; createdAt: string; }

export default function DashboardPage() {
  const { selectedProjectId } = useProjectStore();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  // ... (useEffect hook is the same)
  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      try {
        const response = await axios.get('/api/projects');
        setProjects(response.data);
      } catch (error) { console.error("Failed to fetch projects", error); }
      finally { setLoading(false); }
    };
    fetchProjects();
  }, []);

  // ... (loading and no projects states are the same)
  if (loading) { return ( <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}> <CircularProgress size={60} /> </Box> ); }
  if (!loading && projects.length === 0) { return ( <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '80vh', textAlign: 'center', p: 3 }}> <Typography variant="h5" sx={{ mb: 2 }}>Welcome to FarmEasy!</Typography> <Typography color="text.secondary">You don't have any active crop projects yet.</Typography> </Box> ); }

  // ... (selectedProject logic is the same)
  const selectedProject = projects.find(p => p.id === selectedProjectId);
  let selectedProjectName = '...';
  if (selectedProject?.cropName) {
    if (typeof selectedProject.cropName === 'string') { selectedProjectName = selectedProject.cropName; }
    else if (selectedProject.cropName.english) { selectedProjectName = `${selectedProject.cropName.english} (${selectedProject.cropName.hindi})`; }
  }

  return (
    // The main Box no longer needs background color or minHeight, as the new layout handles it.
    <Box>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: 'center', mb: 3, gap: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>My Dashboard</Typography>
        <ProjectSelector projects={projects} />
      </Box>
      <Typography sx={{ mb: 2 }}>Showing data for Project: <b>{selectedProjectName}</b></Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <Box sx={{ p: 2, background: 'white', borderRadius: 2, boxShadow: 1, height: '100%' }}>
            <ScheduleWidget project={selectedProject} />
          </Box>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Box sx={{ p: 2, background: 'white', borderRadius: 2, boxShadow: 1 }}>
                <MarketPriceWidget project={selectedProject} />
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ p: 2, background: 'white', borderRadius: 2, boxShadow: 1 }}>
                <SchemesWidget project={selectedProject} />
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ p: 2, background: 'white', borderRadius: 2, boxShadow: 1 }}>
                <NewsWidget project={selectedProject} />
              </Box>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
}