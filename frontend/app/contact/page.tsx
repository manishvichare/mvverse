// app/contact/page.tsx
"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/shared/Button";
import { contactApi } from "@/lib/api";
import { ApiError } from "@/lib/api";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setErrorMessage(null);

    const form = e.currentTarget;
    const data = new FormData(form);

    try {
      await contactApi.submit({
        name: String(data.get("name")),
        email: String(data.get("email")),
        subject: String(data.get("subject") || ""),
        message: String(data.get("message")),
      });
      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    }
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-ai-violet dark:focus:ring-ai-violet";

  return (
    <div className="ai-grid-pattern min-h-screen pb-24 pt-12">
      <div className="mx-auto max-w-2xl px-6">
        <div className="text-center max-w-lg mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-3 py-1 text-xs font-semibold text-accent dark:border-ai-violet/30 dark:bg-ai-violet/10 dark:text-ai-violet">
            <span>✉</span> Say hello
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl dark:text-neutral-50">
            Get in Touch
          </h1>
          <p className="mt-2 text-sm sm:text-base text-muted">
            For internship opportunities, project conversations, or a quick hello, I&apos;d be glad to hear from you.
          </p>
        </div>

        {status === "sent" ? (
          <div className="mt-10 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-6 text-center text-emerald-600 dark:text-emerald-400">
            <span className="text-3xl">✓</span>
            <h3 className="mt-2 font-display text-lg font-bold">Thanks for reaching out</h3>
            <p className="mt-1 text-sm">Thanks for reaching out — I&apos;ll review and get back to you shortly.</p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="glass-card mt-10 space-y-5 rounded-2xl p-6 sm:p-8 shadow-sm dark:border-neutral-800"
          >
            <div>
              <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Your Name
              </label>
              <input id="name" name="name" required placeholder="e.g. Dr. Emily Chen" className={inputClass} />
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="name@organization.com"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="subject" className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Subject
              </label>
              <input
                id="subject"
                name="subject"
              placeholder="Internship opportunity, project discussion, or hello"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="message" className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={5}
              placeholder="Write your message here..."
                className={inputClass}
              />
            </div>

            {status === "error" && (
              <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400">
                {errorMessage}
              </p>
            )}

            <Button type="submit" className="contact-submit" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send message"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
