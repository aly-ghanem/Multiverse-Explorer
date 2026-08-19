import Image from "next/image";

import { cn } from "@/lib/utils/cn";

interface SharedCharacterImageProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  variant?: "card" | "detail";
}

export function SharedCharacterImage({
  src,
  alt,
  sizes,
  priority = false,
  variant = "card",
}: SharedCharacterImageProps) {
  return (
    <div
      data-portal-source={variant === "card" ? "" : undefined}
      className={cn(
        "aperture relative aspect-square overflow-hidden bg-orbit",
        variant === "card" ? "rounded-card" : "rounded-overlay",
      )}
    >
      <span className="aperture-ring" />
      <Image
        src={src}
        alt={alt}
        sizes={sizes}
        fill
        priority={priority}
        decoding="async"
        className="object-cover"
      />
    </div>
  );
}
