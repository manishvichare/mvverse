import Link from "next/link";
import { groupSkillsByCategory, isCurrentlyLearning } from "@/lib/skill-groups";
import type { Skill } from "@/lib/types";

export function HomeSkills({ skills }: { skills: Skill[] }) {
  const groups = groupSkillsByCategory(skills);
  const preview = [
    ...groups.filter(group => !isCurrentlyLearning(group.category)),
    ...groups.filter(group => isCurrentlyLearning(group.category)),
  ].slice(0, 3);

  return (
    <section className="home-skills-section" id="skills">
      <div className="portfolio-container">
        <div className="section-heading" data-scroll-reveal>
          <div><div className="eyebrow"><span /> TECHNICAL TOOLKIT</div><h2>Skills</h2></div>
          <Link href="/skills" className="home-skills-link">View All Skills</Link>
        </div>
        {preview.length ? (
          <div className="skills-page-grid">
            {preview.map(({ category, items }) => (
              <section key={category} className="skills-page-card" data-scroll-reveal>
                <h3>{category}</h3>
                <ul className="skills-page-tags">
                  {items.slice(0, 6).map(skill => <li key={skill.id}>{skill.name}</li>)}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <p className="skills-page-empty">No skills added yet.</p>
        )}
      </div>
    </section>
  );
}
