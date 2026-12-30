import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils/cn";

export interface BrandIconProps {
  size?: number;
  surface?: "auto" | "dark" | "light";
  className?: string;
}

export function BrandIcon({
  size = 36,
  surface = "auto",
  className,
}: BrandIconProps) {
  const height = Math.round(size * (140 / 240));

  if (surface === "auto") {
    return (
      <span className={cn("inline-flex shrink-0 items-center", className)}>
        <Image
          src="/brand/pkm-mark-light.svg"
          alt="PKM"
          width={size}
          height={height}
          unoptimized
          className="block dark:hidden"
        />
        <Image
          src="/brand/pkm-mark-dark.svg"
          alt="PKM"
          width={size}
          height={height}
          unoptimized
          className="hidden dark:block"
        />
      </span>
    );
  }

  return (
    <Image
      src={
        surface === "dark"
          ? "/brand/pkm-mark-dark.svg"
          : "/brand/pkm-mark-light.svg"
      }
      alt="PKM"
      width={size}
      height={height}
      unoptimized
      className={cn("inline-block shrink-0", className)}
    />
  );
}
