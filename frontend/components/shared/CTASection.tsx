// components/shared/CTASection.tsx
import { ButtonLink } from "./Button";

export function CTASection({
  title,
  description,
  buttonLabel,
  buttonHref,
}: {
  title: string;
  description?: string;
  buttonLabel: string;
  buttonHref: string;
}) {
  return (
    <section className="border-t border-border bg-ink py-20 text-paper">
      <div className="mx-auto max-w-content px-6 text-center">
        <h2 className="font-display text-3xl sm:text-4xl">{title}</h2>
        {description && <p className="mx-auto mt-4 max-w-xl text-paper/70">{description}</p>}
        <div className="mt-8">
          <ButtonLink href={buttonHref} variant="secondary" className="border-paper text-paper hover:bg-paper hover:text-ink">
            {buttonLabel}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
