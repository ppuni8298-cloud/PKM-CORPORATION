import * as React from "react";
import { ImageWithOverlay } from "./ImageWithOverlay";
import { cn } from "@/lib/utils/cn";

export interface BackgroundImageProps {
  src: string;
  alt: string;
  overlay?: "subtle" | "navy" | "bottom-fade" | "royal";
  className?: string;
  children?: React.ReactNode;
}

export function BackgroundImage({
  src,
  alt,
  overlay = "navy",
  className,
  children,
}: BackgroundImageProps) {
  return (
    <ImageWithOverlay
      src={src}
      alt={alt}
      overlay={overlay}
      aspectClassName=""
      className={cn("min-h-[260px]", className)}
    >
      <div className="flex h-full min-h-inherit flex-col justify-end p-6 sm:p-8">
        {children}
      </div>
    </ImageWithOverlay>
  );
}
