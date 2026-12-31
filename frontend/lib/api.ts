// lib/api.ts
// A small typed fetch client covering every backend endpoint in
// backend/app/routes/. Public GETs need no auth; every write call attaches
// the admin JWT via authHeader().

import { authHeader } from "./auth";
import type {
  About,
  Achievement,
  AnalyticsSummary,
  Blog,
  ContactMessage,
  JourneyItem,
  MessageStatus,
  Project,
  Skill,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const publicRead = !options.method && typeof window === "undefined" &&
    /^\/(about|projects|blogs|skills|achievements|journey)(\/|\?|$)/.test(path);
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeader(),
      ...options.headers,
    },
    ...(publicRead ? { next: { revalidate: 60 } } : { cache: "no-store" }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.detail || res.statusText, res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// --- Auth ----------------------------------------------------------------
export const authApi = {
  login: (email: string, password: string) =>
    request<{ access_token: string; token_type: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => request("/auth/me"),
};

// --- About -----------------------------------------------------------------
export const aboutApi = {
  get: () => request<About>("/about"),
  update: (data: Partial<About>) =>
    request<About>("/about", { method: "PUT", body: JSON.stringify(data) }),
};

// --- Projects --------------------------------------------------------------
export const projectsApi = {
  list: (featured = false) =>
    request<Project[]>(`/projects${featured ? "?featured=true" : ""}`),
  get: (id: number) => request<Project>(`/projects/${id}`),
  create: (data: Partial<Project>) =>
    request<Project>("/projects", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Project>) =>
    request<Project>(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: number) => request<void>(`/projects/${id}`, { method: "DELETE" }),
};

// --- Blogs -------------------------------------------------------------------
export const blogsApi = {
  list: (published = true) =>
    request<Blog[]>(`/blogs?published=${published}`),
  getBySlug: (slug: string) => request<Blog>(`/blogs/slug/${slug}`),
  get: (id: number) => request<Blog>(`/blogs/${id}`),
  create: (data: Partial<Blog>) =>
    request<Blog>("/blogs", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Blog>) =>
    request<Blog>(`/blogs/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: number) => request<void>(`/blogs/${id}`, { method: "DELETE" }),
};

export interface BlogComment {
  id: number;
  name: string;
  text: string;
  created_at: string;
}

export interface AdminBlogComment extends BlogComment {
  blog_id: number;
  blog_title: string;
  approved: boolean;
}

export const commentsApi = {
  list: (slug: string) => request<BlogComment[]>(`/blogs/${encodeURIComponent(slug)}/comments`),
  submit: (slug: string, data: { name: string; text: string }) =>
    request<BlogComment>(`/blogs/${encodeURIComponent(slug)}/comments`, {
      method: "POST", body: JSON.stringify(data),
    }),
  adminList: () => request<AdminBlogComment[]>("/admin/comments"),
  moderate: (id: number, approved: boolean) =>
    request<AdminBlogComment>(`/admin/comments/${id}`, {
      method: "PUT", body: JSON.stringify({ approved }),
    }),
  remove: (id: number) => request<void>(`/admin/comments/${id}`, { method: "DELETE" }),
};

// --- Skills ------------------------------------------------------------------
export const skillsApi = {
  list: (category?: string) =>
    request<Skill[]>(`/skills${category ? `?category=${encodeURIComponent(category)}` : ""}`),
  create: (data: Partial<Skill>) =>
    request<Skill>("/skills", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Skill>) =>
    request<Skill>(`/skills/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: number) => request<void>(`/skills/${id}`, { method: "DELETE" }),
};

// --- Achievements --------------------------------------------------------
export const achievementsApi = {
  list: (featured = false) =>
    request<Achievement[]>(`/achievements${featured ? "?featured=true" : ""}`),
  create: (data: Partial<Achievement>) =>
    request<Achievement>("/achievements", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Achievement>) =>
    request<Achievement>(`/achievements/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: number) => request<void>(`/achievements/${id}`, { method: "DELETE" }),
};

// --- Journey ------------------------------------------------------------------
export const journeyApi = {
  list: () => request<JourneyItem[]>("/journey"),
  create: (data: Partial<JourneyItem>) =>
    request<JourneyItem>("/journey", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<JourneyItem>) =>
    request<JourneyItem>(`/journey/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: number) => request<void>(`/journey/${id}`, { method: "DELETE" }),
};

// --- Contact -----------------------------------------------------------------
export const contactApi = {
  submit: (data: { name: string; email: string; subject?: string; message: string }) =>
    request<ContactMessage>("/contact", { method: "POST", body: JSON.stringify(data) }),
};

// --- Admin: messages -----------------------------------------------------
export const adminMessagesApi = {
  list: (status?: MessageStatus) =>
    request<ContactMessage[]>(`/admin/messages${status ? `?status_filter=${status}` : ""}`),
  updateStatus: (id: number, status: MessageStatus) =>
    request<ContactMessage>(`/admin/messages/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),
  remove: (id: number) => request<void>(`/admin/messages/${id}`, { method: "DELETE" }),
};

// --- Admin: analytics -------------------------------------------------------
export const analyticsApi = {
  get: () => request<AnalyticsSummary>("/admin/analytics"),
};

export { ApiError };
