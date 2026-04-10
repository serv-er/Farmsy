'use client';
import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { useProjectStore } from '../../store/projectStore';
import { useEffect } from 'react';

interface Project {
  id: string;
  cropName: string | { english: string; hindi?: string } | null;
  sowingDate?: string;
  createdAt?: string;
}

interface ProjectSelectorProps {
  projects: Project[];
}

export const ProjectSelector = ({ projects }: ProjectSelectorProps) => {
  const { selectedProject, setSelectedProject } = useProjectStore();

  // Auto-select first project if none selected
  useEffect(() => {
    if (projects.length > 0 && !selectedProject) {
      setSelectedProject(projects[0]);
    }
  }, [projects, selectedProject, setSelectedProject]);

  return (
    <FormControl fullWidth sx={{ maxWidth: '400px', background: 'white' }}>
      <InputLabel>Select Crop Project</InputLabel>

      <Select
        value={selectedProject?.id || ''}
        label="Select Crop Project"
        onChange={(e) => {
          const selected = projects.find(p => p.id === e.target.value);
          if (selected) {
            setSelectedProject(selected);
          }
        }}
      >
        {projects.map((project) => {

          let displayName = 'Unnamed Project';

          if (project.cropName) {
            if (typeof project.cropName === 'string') {
              displayName = project.cropName;
            } else if (project.cropName.english) {
              displayName = project.cropName.hindi
                ? `${project.cropName.english} (${project.cropName.hindi})`
                : project.cropName.english;
            }
          }

          return (
            <MenuItem key={project.id} value={project.id}>
              {displayName}
            </MenuItem>
          );
        })}
      </Select>
    </FormControl>
  );
};
