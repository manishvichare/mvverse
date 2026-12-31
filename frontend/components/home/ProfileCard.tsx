import Image from "next/image";

interface ProfileCardProps {
  profileImageUrl: string | null;
  name: string;
  profileSummary?: string | null;
}

export function ProfileCard({ profileImageUrl, name, profileSummary }: ProfileCardProps) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="relative mx-auto w-full max-w-sm rounded-3xl border border-border bg-white p-4 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-neutral-100 dark:bg-neutral-800">
        {profileImageUrl ? (
          <Image src={profileImageUrl} alt={name} fill priority className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-accent/20 via-ai-violet/10 to-ai-cyan/20">
            <span className="font-display text-7xl font-bold text-accent dark:text-ai-violet">{initials}</span>
          </div>
        )}
      </div>
      <div className="px-2 pb-2 pt-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent dark:text-ai-violet">A little about me</p>
        <h2 className="mt-1 font-display text-xl font-bold text-ink dark:text-neutral-50">{name}</h2>
        {profileSummary && <p className="mt-1 text-sm leading-relaxed text-muted line-clamp-4">{profileSummary}</p>}
      </div>
    </div>
  );
}
