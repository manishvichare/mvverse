// components/blog/MarkdownRenderer.tsx
import ReactMarkdown from "react-markdown";

export function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="prose prose-neutral max-w-none prose-headings:font-display prose-a:text-accent">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}
