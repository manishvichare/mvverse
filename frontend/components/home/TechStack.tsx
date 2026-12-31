// components/home/TechStack.tsx
import type { Skill } from "@/lib/types";

// Fallback emoji and icons per AI/ML & modern engineering skill name
const iconFallbacks: Record<string, string> = {
  python: "🐍",
  pytorch: "🔥",
  tensorflow: "🧠",
  keras: "🔴",
  "hugging face": "🤗",
  huggingface: "🤗",
  transformers: "⚡",
  langchain: "🦜",
  llamaindex: "🦙",
  "scikit-learn": "🔬",
  sklearn: "🔬",
  opencv: "👁️",
  yolo: "🎯",
  cuda: "⚡",
  tensorrt: "🚀",
  onnx: "📦",
  mlflow: "📊",
  "weights & biases": "📈",
  wandb: "📈",
  pandas: "🐼",
  numpy: "🔢",
  fastapi: "⚡",
  docker: "🐳",
  git: "🔧",
  linux: "🐧",
  javascript: "▲",
  typescript: "🔷",
  react: "⚛️",
  "next.js": "▲",
  postgresql: "🐘",
  mysql: "🐬",
  c: "☁️",
  "c++": "🔷",
};

function iconFor(skill: Skill): string {
  if (skill.icon) return skill.icon;
  const key = skill.name.toLowerCase().trim();
  return iconFallbacks[key] || "🛠️";
}

export function TechStack({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) return null;

  // Group by category if available
  const categories = Array.from(new Set(skills.map((s) => s.category || "Core Technologies")));

  return (
    <section className="border-t border-border py-16 dark:border-neutral-800">
      <div className="mx-auto max-w-content px-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent dark:text-ai-violet">
              Skills
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl dark:text-neutral-50">
              Technical skills by area
            </h2>
          </div>
        </div>

        <div className="mt-8 space-y-6">
          {categories.map((cat) => {
            const catSkills = skills.filter((s) => (s.category || "Core Technologies") === cat);
            return (
              <div key={cat}>
                <h3 className="text-xs font-mono font-medium uppercase text-muted tracking-wider mb-3">
                  {cat}
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {catSkills.map((skill) => (
                    <span
                      key={skill.id}
                      className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-ink shadow-sm transition hover:border-accent/50 hover:shadow-md dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:border-ai-violet/50"
                    >
                      <span className="text-base">{iconFor(skill)}</span>
                      <span>{skill.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
