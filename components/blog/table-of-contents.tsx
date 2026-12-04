import type { Heading } from "@/lib/types";

export function TableOfContents({ headings }: { headings: Heading[] }) {
  const visibleHeadings = headings.filter((heading) => heading.level <= 3);

  if (visibleHeadings.length < 2) return null;

  return (
    <nav aria-label="En esta nota" className="sticky top-24">
      <p className="eyebrow">En esta nota</p>
      <ul className="mt-4 border-l border-border">
        {visibleHeadings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className={
                heading.level === 3
                  ? "-ml-px block border-l border-transparent py-1 pl-7 text-[0.8rem] leading-snug text-muted-foreground transition-colors hover:border-brand hover:text-foreground"
                  : "-ml-px block border-l border-transparent py-1 pl-4 text-[0.82rem] leading-snug text-muted-foreground transition-colors hover:border-brand hover:text-foreground"
              }
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
