"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Link2 } from "lucide-react";

import { LinkedInIcon, WhatsAppIcon, XIcon } from "@/components/icons/social-icons";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function ShareButtons({
  url,
  title,
  className,
}: {
  url: string;
  title: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const links = [
    {
      label: "Compartir en X",
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      icon: <XIcon className="size-3.5" />,
    },
    {
      label: "Compartir en LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      icon: <LinkedInIcon className="size-3.5" />,
    },
    {
      label: "Compartir en WhatsApp",
      href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      icon: <WhatsAppIcon className="size-3.5" />,
    },
  ];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <TooltipProvider delayDuration={250}>
      <div
        className={cn("flex items-center gap-0.5", className)}
        aria-label="Compartir esta nota"
      >
        <span className="mr-1 hidden text-xs text-muted-foreground sm:inline">
          Compartir
        </span>

        {links.map((link) => (
          <Tooltip key={link.label}>
            <TooltipTrigger asChild>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon" }),
                  "size-8 text-muted-foreground hover:text-foreground",
                )}
              >
                {link.icon}
              </a>
            </TooltipTrigger>
            <TooltipContent>{link.label}</TooltipContent>
          </Tooltip>
        ))}

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={copyLink}
              aria-label={copied ? "Enlace copiado" : "Copiar enlace"}
              className="size-8 text-muted-foreground hover:text-foreground"
            >
              {copied ? (
                <Check className="size-3.5 text-brand" aria-hidden="true" />
              ) : (
                <Link2 className="size-3.5" aria-hidden="true" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {copied ? "¡Enlace copiado!" : "Copiar enlace"}
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
