// This file will hold all the common data structures for our application.

export interface Scheme {
  _id?: string; // from MongoDB
  name: string;
  description: string;
  keywords: string[];
  link: string;
  applicationPeriod: string;
  benefits: string[];
  documents: string[];
  howToApply: string;
  lastUpdated?: Date;
}


export interface Project {
  id: string; // We format _id to id on the frontend
  _id?: string;
  cropName: string | { english: string; hindi: string } | null;
  createdAt: string;
}

export interface Task {
  _id: string;
  day: number;
  title: string;
  description: string;
  isCompleted: boolean;
  date: string;
}