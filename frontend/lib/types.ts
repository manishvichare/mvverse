// lib/types.ts
// TypeScript types mirroring the backend's Pydantic schemas (app/schemas/*.py).

export interface About {
  id: number;
  full_name: string;
  tagline: string | null;
  bio: string | null;
  education: string | null;
  currently_learning: string | null;
  interests: string | null;
  goals: string | null;
  profile_image_url: string | null;
  resume_url: string | null;
  email: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  leetcode_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  twitter_url: string | null;
  website_url: string | null;
  updated_at: string;
}

export interface Project {
  id: number;
  title: string;
  description: string | null;
  short_description: string | null;
  cover_image_url: string | null;
  demo_url: string | null;
  repo_url: string | null;
  tech_stack: string | null; // comma-separated
  is_featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Blog {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string; // markdown
  cover_image_url: string | null;
  tags: string | null; // comma-separated
  reading_time_minutes: number;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
  icon: string | null;
  proficiency: number | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: number;
  title: string;
  issuer: string | null;
  description: string | null;
  certificate_url: string | null;
  certificate_image_url: string | null;
  issued_on: string | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface JourneyItem {
  id: number;
  title: string;
  organization: string | null;
  description: string | null;
  category: "education" | "hackathon" | "experience" | null;
  semester: string | null;
  graduation_year: number | null;
  image_url: string | null;
  certificate_url: string | null;
  start_date: string | null;
  end_date: string | null;
  is_ongoing: boolean;
  icon: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export type MessageStatus = "new" | "read" | "archived";

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: MessageStatus;
  created_at: string;
}

export interface AnalyticsSummary {
  total_projects: number;
  total_blogs: number;
  published_blogs: number;
  new_messages: number;
  total_messages: number;
}

export interface User {
  id: number;
  email: string;
  full_name: string | null;
  created_at: string;
}
