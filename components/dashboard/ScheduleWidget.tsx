'use client';
import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  LinearProgress,
  Chip
} from '@mui/material';
import TodayIcon from '@mui/icons-material/Today';
import EventIcon from '@mui/icons-material/Event';
import { useProjectStore } from '../../store/projectStore';

// ✅ Types
interface Task {
  type: string;
  description: string;
}

interface LifecycleDay {
  day: number;
  stage: string;
  tasks: Task[];
}

interface LifecycleData {
  crop: string;
  currentDay: number;
  durationDays: number;
  currentStage: string;
  progressPercentage: number;
  todaysTasks: Task[];
  lifecycle: LifecycleDay[];
}

export const ScheduleWidget = () => {
  const { selectedProject } = useProjectStore();

  const [data, setData] = useState<LifecycleData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!selectedProject?.cropName) return;

    const cropName =
      typeof selectedProject.cropName === "string"
        ? selectedProject.cropName
        : selectedProject.cropName.english;

    const sowingDate = selectedProject.sowingDate || '';

    setLoading(true);

    fetch(`/api/crop-lifecycle?crop=${cropName}&sowingDate=${sowingDate}`)
      .then(res => res.json())
      .then((result: LifecycleData) => {
        setData(result);
      })
      .catch(err => {
        console.error("Lifecycle fetch failed:", err);
      })
      .finally(() => setLoading(false));

  }, [selectedProject]);

  if (loading) return <CircularProgress />;

  if (!data || !data.lifecycle) {
    return (
      <Typography color="error">
        Failed to load lifecycle data.
      </Typography>
    );
  }

  const upcomingDays = (data.lifecycle || []).filter(
    (day: LifecycleDay) =>
      day.day > data.currentDay &&
      day.day <= data.currentDay + 7
  );

  return (
    <Box>

      {/* Progress */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6">
          {data.crop} – Day {data.currentDay} of {data.durationDays}
        </Typography>

        <Chip
          label={`Stage: ${data.currentStage}`}
          color="primary"
          sx={{ my: 1 }}
        />

        <LinearProgress
          variant="determinate"
          value={data.progressPercentage || 0}
          sx={{ height: 8, borderRadius: 5 }}
        />

        <Typography variant="caption">
          {data.progressPercentage || 0}% completed
        </Typography>
      </Box>

      {/* Today */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <TodayIcon sx={{ mr: 1 }} color="primary" />
        <Typography variant="h6">Today&apos;s Tasks</Typography>
      </Box>

      {data.todaysTasks?.length > 0 ? (
        <List dense>
          {data.todaysTasks.map((task: Task, index: number) => (
            <ListItem key={index}>
              <ListItemText
                primary={task.description}
                secondary={task.type}
              />
            </ListItem>
          ))}
        </List>
      ) : (
        <Typography variant="body2" color="text.secondary">
          No specific tasks today.
        </Typography>
      )}

      {/* Upcoming */}
      <Box sx={{ display: 'flex', alignItems: 'center', mt: 3, mb: 1 }}>
        <EventIcon sx={{ mr: 1 }} color="action" />
        <Typography variant="h6">Upcoming (Next 7 Days)</Typography>
      </Box>

      {upcomingDays.length > 0 ? (
        <List dense>
          {upcomingDays.map((day: LifecycleDay) => (
            <ListItem key={day.day}>
              <ListItemText
                primary={`Day ${day.day} – ${day.stage}`}
                secondary={(day.tasks || [])
                  .map((t: Task) => t.description)
                  .join(", ")}
              />
            </ListItem>
          ))}
        </List>
      ) : (
        <Typography variant="body2" color="text.secondary">
          No major upcoming tasks this week.
        </Typography>
      )}

    </Box>
  );
};