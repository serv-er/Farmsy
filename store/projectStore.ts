import { create } from 'zustand';

export interface Project {
  id: string;
  cropName: string | { english: string; hindi?: string } | null;
  sowingDate?: string;
  createdAt?: string;
}

interface ProjectState {
  selectedProject: Project | null;
  setSelectedProject: (project: Project) => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
  selectedProject: null,
  setSelectedProject: (project) => {
    console.log("[Zustand] Selected project:", project);
    set({ selectedProject: project });
  },
}));
