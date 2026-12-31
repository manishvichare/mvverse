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
  const Heading = headingLevel;
  const headingClasses = [
    headingLevel === "h3" ? "home-skills-card-title" : "",
  ].filter(Boolean).join(" ") || undefined;

  return (
    <section className="skills-page-card" data-scroll-reveal={reveal ? true : undefined}>
      <Heading className={headingClasses}>
        {category}
      </Heading>
      <SkillTagList skills={skills} />
    </section>
  );
}
