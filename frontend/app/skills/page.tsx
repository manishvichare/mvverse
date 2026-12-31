import { skillsApi } from "@/lib/api";
import type { Skill } from "@/lib/types";
import { groupSkillsByCategory, isCurrentlyLearning } from "@/lib/skill-groups";
import { pageSeo } from "@/lib/site-seo";

export const metadata = pageSeo("/skills", "Skills — Manish Vichare", "Technical skills and current learning areas of Manish Vichare.");

function SkillTags({ skills }: { skills: Skill[] }) {
  return (
    <ul className="skills-page-tags">
      {skills.map(skill => <li key={skill.id}>{skill.name}</li>)}
    </ul>
  );
}

export default async function SkillsPage() {
  const skills = await skillsApi.list().catch(() => []);
  const groups = groupSkillsByCategory(skills);
  const categories = groups.filter(group => !isCurrentlyLearning(group.category));
  const learning = groups.filter(group => isCurrentlyLearning(group.category)).flatMap(group => group.items);

  return (
    <div className="skills-page ai-grid-pattern">
      <div className="portfolio-container">
        <header className="skills-page-header">
          <div className="eyebrow"><span /> SKILLS</div>
          <h1>Technical skills</h1>
          <p>Tools and topics grouped by area.</p>
        </header>

        {groups.length === 0 && <p className="skills-page-empty">No skills added yet.</p>}

        {categories.length > 0 && (
          <div className="skills-page-grid">
            {categories.map(({ category, items }) => (
              <section key={category} className="skills-page-card">
                <h2>{category}</h2>
                <SkillTags skills={items} />
              </section>
            ))}
          </div>
        )}

        {learning.length > 0 && (
          <section className="skills-page-learning">
            <h2>Currently learning</h2>
            <SkillTags skills={learning} />
          </section>
        )}
      </div>
    </div>
  );
}
