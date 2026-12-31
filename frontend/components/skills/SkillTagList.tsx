import type { Skill } from "@/lib/types";

function isImageUrl(value: string) {
  return /^(https?:\/\/|\/)/i.test(value);
}

export function SkillTagList({ skills }: { skills: Skill[] }) {
  return (
    <ul className="skills-page-tags">
      {skills.map(skill => {
        const icon = skill.icon?.trim();
        return (
          <li key={skill.id}>
            {icon && (
              isImageUrl(icon)
                ? <img className="skills-page-tag-icon" src={icon} alt="" loading="lazy" />
                : <span className="skills-page-tag-icon-text" aria-hidden="true">{icon}</span>
            )}
            <span>{skill.name}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function SkillCategoryCard({
  category,
  skills,
  headingLevel = "h2",
  reveal = false,
}: {
  category: string;
  skills: Skill[];
  headingLevel?: "h2" | "h3";
  reveal?: boolean;
}) {
  const isToolsCategory = category.trim().toLowerCase() === "tools";
  const vscode = isToolsCategory
    ? skills.find(skill => /^(vs\s?code|visual studio code)$/i.test(skill.name.trim()))
    : undefined;
  const title = vscode?.name ?? category;
  const displaySkills = vscode
    ? skills.map(skill => skill.id === vscode.id ? { ...skill, name: category, icon: null } : skill)
    : skills;
  const Heading = headingLevel;
  const icon = vscode?.icon?.trim();
  const headingClasses = [
    headingLevel === "h3" ? "home-skills-card-title" : "",
    vscode ? "skills-page-heading--neon" : "",
  ].filter(Boolean).join(" ") || undefined;

  return (
    <section className="skills-page-card" data-scroll-reveal={reveal ? true : undefined}>
      <Heading className={headingClasses}>
        {icon && (isImageUrl(icon)
          ? <img className="skills-page-heading-icon" src={icon} alt="" />
          : <span className="skills-page-tag-icon-text" aria-hidden="true">{icon}</span>)}
        {title}
      </Heading>
      <SkillTagList skills={displaySkills} />
    </section>
  );
}
