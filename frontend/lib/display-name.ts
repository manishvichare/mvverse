export function portfolioDisplayName(name?: string | null) {
  const trimmed = name?.trim();
  if (!trimmed || /^manish\s+prakash\s+vichare$/i.test(trimmed)) return "Manish Vichare";
  return trimmed;
}
