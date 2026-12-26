"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";

export interface ShowcaseImageProps {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly caption: string;
  readonly priority?: boolean;
  readonly className?: string;
}

export function ShowcaseImage({
  src,
  alt,
  width,
  height,
  caption,
  priority = false,
  className = "",
}: ShowcaseImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={{ aspectRatio: `${width} / ${height}` }}
        className={`flex w-full flex-col items-center justify-center gap-3 rounded-[var(--radius-lg)] border border-border bg-surface-muted p-6 text-center ${className}`}
      >
        <span
          aria-hidden="true"
          className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] bg-surface text-text-muted shadow-[var(--shadow-card)]"
        >
          <ImageOff className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
          Prévia visual indisponível no momento
        </p>
        <p className="max-w-xs text-sm leading-relaxed text-text">{caption}</p>
      </div>
    );
  }

  return (
    <div
      style={{ aspectRatio: `${width} / ${height}` }}
      className={`relative w-full overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-card)] ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        onError={() => setHasError(true)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}
