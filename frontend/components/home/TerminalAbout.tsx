// components/home/TerminalAbout.tsx
import type { About } from "@/lib/types";

export function TerminalAbout({ about }: { about: About | null }) {
  if (!about) return null;

  const lines = [
    { cmd: "whoami", output: about.full_name },
    { cmd: "role", output: about.tagline || "AI / Machine Learning Engineer" },
    { cmd: "stack", output: "PyTorch • Hugging Face • CUDA • TensorRT • FastAPI • Docker" },
    { cmd: "research_areas", output: "Foundation Models • LLM Fine-Tuning • Real-time Computer Vision • MLOps" },
    about.email ? { cmd: "contact", output: about.email } : null,
    about.github_url ? { cmd: "github", output: about.github_url.replace(/^https?:\/\//, "") } : null,
  ].filter((line): line is { cmd: string; output: string } => line !== null);

  return (
    <section className="border-t border-border py-16 dark:border-neutral-800">
      <div className="mx-auto max-w-content px-6">
        <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent dark:text-ai-violet">
          System Console
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl dark:text-neutral-50">
          AI Engineer Specs &amp; Environment
        </h2>

        <div className="mt-8 overflow-hidden rounded-2xl border border-neutral-800 bg-[#0c0d14] font-mono text-sm text-neutral-200 shadow-2xl">
          {/* Terminal Window Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 bg-[#12141f]">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-500/80" />
              <span className="h-3 w-3 rounded-full bg-amber-500/80" />
              <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
              <span className="ml-2 text-xs text-neutral-400">manish@ai-cluster: ~</span>
            </div>
            <span className="text-[11px] text-ai-cyan font-semibold">CUDA 12.4 • PyTorch 2.4.0</span>
          </div>

          <div className="space-y-4 p-6">
            {lines.map((line) => (
              <div key={line.cmd}>
                <p className="text-neutral-400">
                  <span className="text-ai-violet font-bold">➜</span>{" "}
                  <span className="text-ai-cyan">~</span>{" "}
                  <span className="text-white font-medium">{line.cmd}</span>
                </p>
                <p className="mt-1 text-emerald-400 pl-4 border-l border-white/10">
                  {line.output}
                </p>
              </div>
            ))}
            <div className="pt-2">
              <p className="text-neutral-400">
                <span className="text-ai-violet font-bold">➜</span>{" "}
                <span className="text-ai-cyan">~</span>{" "}
                <span className="animate-pulse inline-block h-4 w-2 bg-accent align-middle ml-1" />
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
