import type { ReactNode } from "react";

/** Shared shell for static, Google-friendly informational pages. */
export function LegalPage({
  title,
  updated = "August 2026",
  children,
}: {
  title: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">
        Last updated: {updated}
      </p>
      <div className="mt-8 flex flex-col gap-5 text-sm leading-relaxed text-foreground/80 [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
        {children}
      </div>
    </article>
  );
}
