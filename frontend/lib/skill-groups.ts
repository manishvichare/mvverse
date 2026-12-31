import type { Skill } from "@/lib/types";

export function groupSkillsByCategory(skills: Skill[]) {
  const groups = new Map<string, Skill[]>();
  for (const skill of skills) {
    const category = skill.category?.trim() || "General Stack";
    const group = groups.get(category) || [];
    group.push(skill);
    groups.set(category, group);
  }
  return Array.from(groups, ([category, items]) => ({ category, items }));
}

export function isCurrentlyLearning(category: string) {
  return category.replace(/\s+/g, " ").trim().toLowerCase() === "currently learning";
}
