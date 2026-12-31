import { pageSeo } from "@/lib/site-seo";

export const metadata = pageSeo("/contact", "Contact — Manish Vichare", "Get in touch with Manish Vichare about projects and opportunities.");

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
