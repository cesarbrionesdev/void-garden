import Image from "next/image";

import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function ProfileAvatar({
  className,
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  const { profile } = siteConfig;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border/70 bg-muted",
        className,
      )}
    >
      <Image
        src={profile.avatar}
        alt={`Retrato de ${profile.name}`}
        width={800}
        height={800}
        priority={priority}
        sizes="(max-width: 1024px) 88vw, 360px"
        className="aspect-square h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 ring-1 ring-white/5 ring-inset"
        aria-hidden="true"
      />
    </div>
  );
}
