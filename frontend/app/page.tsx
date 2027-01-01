import Link from "next/link";
import Image from "@/components/PortfolioImage";
import { TechnicalNotes } from "@/components/home/TechnicalNotes";
import { HomeSkills } from "@/components/home/HomeSkills";
import { NeuralVisual } from "@/components/home/NeuralVisual";
import { ScrollMotion } from "@/components/home/ScrollMotion";
import { LiveDemoLink } from "@/components/projects/LiveDemoLink";
import { aboutApi, blogsApi, projectsApi, skillsApi } from "@/lib/api";
import { portfolioDisplayName } from "@/lib/display-name";
import { pageSeo } from "@/lib/site-seo";

export const metadata = pageSeo("/", "Manish Vichare | AI & ML Student", "Explore Manish Vichare’s AI and machine learning projects, technical blogs, skills and student portfolio.");

export default async function HomePage() {
  const [about, projects, posts, skills] = await Promise.all([
    aboutApi.get().catch(() => null),
    projectsApi.list().catch(() => []),
    blogsApi.list(true).catch(() => []),
    skillsApi.list().catch(() => []),
  ]);
  const name = portfolioDisplayName(about?.full_name);
  const profileLinks = [
    { label: "GitHub", href: about?.github_url },
    { label: "LinkedIn", href: about?.linkedin_url },
    { label: "LeetCode", href: about?.leetcode_url },
    { label: "Instagram", href: about?.instagram_url },
  ].filter(link => link.href);
  const selected = projects.filter(project => project.is_featured);
  const showcase = (selected.length ? selected : projects).slice(0, 3);

  return (
    <ScrollMotion>
      <section className="portfolio-hero">
        <div className="portfolio-container hero-grid">
          <div className="hero-copy">
            <h1 className="comic-hero-heading"><strong>Learning AI.</strong><br /><em>Building it.</em></h1>
            <p className="hero-name">I’m {name}</p>
            <p className="hero-description">I turn ideas in AI and Machine Learning into practical projects and technical blogs.</p>
            <div className="hero-buttons">
              <a className="primary-action" href="#work">Explore Projects</a>
              <a className="secondary-action" href="#technical-notes">Read technical blogs </a>
            </div>
          </div>
          <NeuralVisual projectNames={projects.map(project => project.title)} skillNames={skills.map(skill => skill.name)} />
        </div>
      </section>

      <section className="about-page home-about-section" aria-labelledby="home-about-title">
        <div className="portfolio-container about-layout">
          <aside className="about-sidebar" data-scroll-reveal>
            <div className="about-photo">
              {about?.profile_image_url
                ? <Image src={about.profile_image_url} alt={name} fill sizes="(max-width: 767px) 160px, 290px" className="object-cover" priority />
                : <span aria-label={name}>{name.split(" ").map(part => part[0]).slice(0, 2).join("")}</span>}
            </div>
            <div className="about-socials">
              {profileLinks.map(link => <a key={link.label} className="about-social-pink" href={link.href!} target="_blank" rel="noreferrer">{link.label}</a>)}
            </div>
          </aside>

          <div className="about-content home-about-content">
            <header data-scroll-reveal>
              <h2 id="home-about-title" className="comic-spider-title home-about-title">Origin Story</h2>
              <p className="comic-section-label">About</p>
              <p className="about-person-name">{name}</p>
              <p className="about-tagline">AI &amp; ML Engineering Student | Building Ideas into Intelligent Solutions</p>
            </header>
            <section data-scroll-reveal>
              <p className="about-description">I'm an AI &amp; Machine Learning engineering student passionate about technology, problem-solving, and building things that make a difference.</p>
              <Link className="about-link" href="/about">Read my full story</Link>
            </section>
          </div>
        </div>
      </section>

      <section id="work" className="work-section">
        <div className="portfolio-container">
          <div className="section-heading" data-scroll-reveal>
            <div><h2>Missions</h2><p className="comic-section-label">Projects</p></div>
            <Link href="/projects" className="text-link">All projects </Link>
          </div>
          {showcase.length ? (
            <div className="project-list">
              {showcase.map((project) => (
                <div className="workspace-project" data-scroll-reveal key={project.id}>
                  <Link href={`/projects/${project.id}`} className="project-card-link">
                  <div className="project-cover">
                    {project.cover_image_url ? (
                      <Image src={project.cover_image_url} alt="" fill sizes="(max-width: 680px) 100vw, 33vw" className="project-cover-image" />
                    ) : (
                      <span className="project-cover-empty">Preview image unavailable</span>
                    )}
                  </div>
                  <div className="project-card-copy">
                    <h3 className="project-title">{project.title}</h3><p>{project.short_description || "Explore this project and its implementation."}</p>
                    <div className="project-tags">
                      {(project.tech_stack || "").split(",").map(t => t.trim()).filter(Boolean).map((t, i) => <span className="project-tag" key={i}>{t}</span>)}
                    </div>
                  </div>
                  </Link>
                  {project.demo_url && <div className="home-demo-action"><LiveDemoLink href={project.demo_url} /></div>}
                </div>
              ))}
            </div>
          ) : (
            <div className="workspace-empty" data-scroll-reveal>
              <div className="workspace-icon" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none"><path d="M5 9h9l3 3h10v13H5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="m12 17-3 3 3 3m8-6 3 3-3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <div><h3>Projects in progress</h3><p>This space will feature my AI and ML projects as I build and document them.</p></div>
            </div>
          )}
        </div>
      </section>

      <TechnicalNotes posts={posts} />
      <HomeSkills skills={skills} />
      <section className="connect-section">
        <div className="portfolio-container connect-inner" data-scroll-reveal>
          <div><h2 className="comic-spider-title">Let’s connect</h2><p>Open to learning opportunities and project conversations.</p></div>
          <Link href="/contact" className="primary-action">Get in touch </Link>
        </div>
      </section>
    </ScrollMotion>
  );
}


