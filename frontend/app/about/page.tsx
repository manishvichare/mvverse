import Image from "@/components/PortfolioImage";
import { aboutApi, achievementsApi, journeyApi } from "@/lib/api";
import { resolvePortfolioImage } from "@/lib/portfolio-image";
import type { JourneyItem } from "@/lib/types";
import { portfolioDisplayName } from "@/lib/display-name";
import { pageSeo } from "@/lib/site-seo";

export const metadata = pageSeo("/about", "About — Manish Vichare", "Background, education, learning and hackathon experience of Manish Vichare.");

function fileUrl(url: string) {
  return resolvePortfolioImage(url).src;
}

function Timeline({ items }: { items: JourneyItem[] }) {
  return (
    <ol className="about-timeline">
      {items.map(item => (
        <li key={item.id}>
          <div className="timeline-marker" aria-hidden="true" />
          <div className="timeline-content">
            <h3>{item.title}</h3>
            {item.organization && <p className="about-organization">{item.organization}</p>}
            <div className="about-meta">
              {item.semester && <span>{item.semester}</span>}
              {item.graduation_year && <span>Graduation {item.graduation_year}</span>}
              {item.start_date && <span>{item.start_date.slice(0, 4)}{item.is_ongoing ? " – Present" : item.end_date ? ` – ${item.end_date.slice(0, 4)}` : ""}</span>}
            </div>
            {item.description && <p className="about-description">{item.description}</p>}
            {item.image_url && <div className="about-record-image"><Image src={item.image_url} alt={item.title} fill className="object-cover" /></div>}
            {item.certificate_url && <a className="about-link" href={fileUrl(item.certificate_url)} target="_blank" rel="noreferrer">View proof</a>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export default async function AboutPage() {
  const [about, journey, achievements] = await Promise.all([
    aboutApi.get().catch(() => null),
    journeyApi.list().catch(() => []),
    achievementsApi.list().catch(() => []),
  ]);
  if (!about) return <div className="portfolio-container py-16 text-muted">About content has not been set up yet.</div>;
  const name = portfolioDisplayName(about.full_name);

  const links = [
    { label: "GitHub", href: about.github_url },
    { label: "LinkedIn", href: about.linkedin_url },
    { label: "LeetCode", href: about.leetcode_url },
    { label: "Instagram", href: about.instagram_url },
    { label: "YouTube", href: about.youtube_url },
    { label: "Twitter / X", href: about.twitter_url },
    { label: "Website", href: about.website_url },
  ].filter(link => link.href);
  const education = journey.filter(item => item.category === "education");
  const events = journey.filter(item => item.category === "hackathon" || item.category === "experience");
  const learning = (about.currently_learning || "").split(/[\n,]+/).map(t => t.trim()).filter(Boolean);

  return (
    <div className="about-page ai-grid-pattern">
      <div className="portfolio-container about-layout">
        <aside className="about-sidebar" data-scroll-reveal>
          <div className="about-photo">
            {about.profile_image_url
              ? <Image src={about.profile_image_url} alt={name} fill className="object-cover" priority />
              : <span aria-label={name}>{name.split(" ").map(n => n[0]).slice(0, 2).join("")}</span>}
          </div>
          <div className="about-socials">
            {links.map(link => <a key={link.label} className={["GitHub", "LinkedIn", "LeetCode", "Instagram", "YouTube"].includes(link.label) ? "about-social-pink" : undefined} href={link.href!} target="_blank" rel="noreferrer">{link.label}</a>)}
          </div>
        </aside>

        <div className="about-content">
          <header data-scroll-reveal>
            <h1 className="comic-spider-title">Origin Story</h1>
            <p className="comic-section-label">About</p>
            <p className="about-person-name">{name}</p>
            {about.tagline && <p className="about-tagline">{about.tagline}</p>}
          </header>
          {(about.bio || about.interests) && <section data-scroll-reveal>
            <h2>Background</h2>
            {about.bio && <p className="about-description">{about.bio}</p>}
            {about.interests && <p className="about-description"><strong>Interests</strong> · {about.interests}</p>}
          </section>}
          {learning.length > 0 && <section data-scroll-reveal>
            <h2>Currently learning</h2>
            <div className="about-topics">{learning.map((topic, i) => <span className="project-tag" key={i}>{topic}</span>)}</div>
          </section>}
          {(education.length > 0 || about.education) && <section data-scroll-reveal>
            <h2>Education</h2>
            {education.length > 0 ? <Timeline items={education} /> : <p className="about-description">{about.education}</p>}
          </section>}
          {events.length > 0 && <section data-scroll-reveal>
            <h2>Hackathons &amp; experience</h2>
            <Timeline items={events} />
          </section>}
          {achievements.length > 0 && <section data-scroll-reveal>
            <h2>Hall of Victories</h2>
            <p className="comic-section-label">Certificates</p>
            <ul className="about-timeline">
              {achievements.map(item => <li key={item.id}>
                <div className="timeline-marker" aria-hidden="true" />
                <div className="timeline-content">
                  <h3>{item.title}</h3>
                  {item.issuer && <p className="about-organization">{item.issuer}</p>}
                  {item.issued_on && <div className="about-meta">{item.issued_on.slice(0, 4)}</div>}
                  {item.description && <p className="about-description">{item.description}</p>}
                  {item.certificate_image_url && <div className="about-record-image"><Image src={item.certificate_image_url} alt={item.title} fill className="object-contain" /></div>}
                  {item.certificate_url && <a className="about-link" href={fileUrl(item.certificate_url)} target="_blank" rel="noreferrer">View certificate</a>}
                </div>
              </li>)}
            </ul>
          </section>}
          {about.goals && <section data-scroll-reveal><h2>Goals</h2><p className="about-description">{about.goals}</p></section>}
          {about.resume_url && <section id="resume" data-scroll-reveal><h2>Resume</h2>
            <a className="about-resume-button" href={fileUrl(about.resume_url)} target="_blank" rel="noreferrer">View Resume</a>
          </section>}
        </div>
      </div>
    </div>
  );
}
