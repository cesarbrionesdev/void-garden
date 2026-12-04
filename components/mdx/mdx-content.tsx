import { renderMdx } from "@/lib/mdx";
import { cn } from "@/lib/utils";

export async function MdxContent({
  source,
  className,
}: {
  source: string;
  className?: string;
}) {
  "use cache";
  const content = await renderMdx(source);

  return (
    <div
      className={cn(
        "prose prose-lg max-w-none dark:prose-invert",
        "prose-headings:text-foreground prose-h2:mt-14 prose-h2:mb-5 prose-h2:text-[2rem] prose-h2:leading-tight prose-h3:mt-10 prose-h3:mb-3 prose-h3:text-[1.4rem]",
        "prose-p:leading-[1.8] prose-p:text-foreground/90",
        "prose-li:my-1.5 prose-li:leading-[1.75]",
        "prose-a:font-medium prose-a:text-brand prose-a:decoration-brand/35 prose-a:underline-offset-4 hover:prose-a:decoration-brand",
        "prose-strong:font-semibold prose-strong:text-foreground",
        "prose-blockquote:my-10 prose-blockquote:border-l-2 prose-blockquote:pl-6 prose-blockquote:text-[1.25rem] prose-blockquote:leading-relaxed",
        "prose-img:rounded-xl",
        "prose-hr:border-border",
        "prose-th:text-left prose-th:text-foreground prose-td:align-top",
        className,
      )}
    >
      {content}
    </div>
  );
}
