import { skillsApi } from "@/lib/api";
import { groupSkillsByCategory, isCurrentlyLearning } from "@/lib/skill-groups";
import { pageSeo } from "@/lib/site-seo";
import { SkillCategoryCard, SkillTagList } from "@/components/skills/SkillTagList";

export const metadata = pageSeo("/skills", "Skills — Manish Vichare", "Technical skills and current learning areas of Manish Vichare.");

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
              <SkillCategoryCard key={category} category={category} skills={items} />
            ))}
          </div>
        )}

        {learning.length > 0 && (
          <section className="skills-page-learning">
            <h2>Currently learning</h2>
            <SkillTagList skills={learning} />
          </section>
        )}
      </div>
    </div>
  );
}
