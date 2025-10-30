export interface PersonalInfo {
  name: string;
  title: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  location: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  description: string[];
  imageUrl?: string;
  imagePrompt?: string;
  link?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  imageUrl?: string;
  imagePrompt?: string;
  link?: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  period: string;
}

export interface Section {
  id: string;
  type: 'about' | 'experience' | 'projects' | 'skills' | 'education' | 'contact';
  title: string;
}

export interface WebsiteData {
  personalInfo: PersonalInfo;
  about: string;
  experience: Experience[];
  projects: Project[];
  skills: Skill[];
  education: Education[];
  sections: Section[];
  heroImageUrl?: string;
  heroImagePrompt?: string;
}

export interface Theme {
  name: string;
  background: string;
  primary: string;
  secondary: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
}