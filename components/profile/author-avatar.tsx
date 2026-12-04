import Image from "next/image";

import { siteConfig } from "@/lib/site";
import { cn, getInitials } from "@/lib/utils";

export function AuthorAvatar({
  name,
  className,
  priority = false,
}: {
  name: string;
  className?: string;
  priority?: boolean;
}) {
  if (name === siteConfig.author.name) {
    return (
      <Image
        src={siteConfig.profile.avatar}
        alt=""
        width={96}
        height={96}
        priority={priority}
        sizes="96px"
        className={cn(
          "shrink-0 rounded-full border border-brand/20 object-cover",
          className,
        )}
      />
    );
  }

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-brand/10 font-serif font-semibold text-brand",
        className,
      )}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}
