import type { MetadataRoute } from "next";
import { blogsApi, projectsApi } from "@/lib/api";
import { siteUrl } from "@/lib/site-seo";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteUrl) return [];
  const [posts, projects] = await Promise.all([
    blogsApi.list(true).catch(() => []),
    projectsApi.list().catch(() => []),
  ]);
  const pages = ["/", "/about", "/projects", "/blog", "/skills", "/journey", "/achievements", "/contact"];
  return [
    ...pages.map(path => ({ url: new URL(path, siteUrl).toString() })),
    ...posts.filter(post => post.is_published).map(post => ({
      url: `${siteUrl}/blog/${encodeURIComponent(post.slug)}`, lastModified: post.updated_at,
    })),
    ...projects.map(project => ({ url: `${siteUrl}/projects/${project.id}`, lastModified: project.updated_at })),
  ];
}
