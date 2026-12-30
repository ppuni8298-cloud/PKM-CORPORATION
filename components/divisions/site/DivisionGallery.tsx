import * as React from "react";
import Image from "next/image";
import type { DivisionConfig } from "@/lib/config/brand";
import type { DivisionGalleryItem } from "@/lib/config/division-pages";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

export interface DivisionGalleryProps {
  division: DivisionConfig;
  eyebrow: string;
  heading: string;
  description: string;
  items: readonly DivisionGalleryItem[];
}

export function DivisionGallery({
  division,
  eyebrow,
  heading,
  description,
  items,
}: DivisionGalleryProps) {
  return (
    <Section tone="secondary" spacing="md">
      <Container className="space-y-10">
        <div className="max-w-2xl space-y-2.5">
          <p
            className="font-display text-[0.72rem] font-semibold tracking-[0.2em] uppercase"
            style={{ color: division.accentTextToken }}
          >
            {eyebrow}
          </p>
          <h2
            className="font-display font-bold tracking-tight text-foreground"
            style={{ fontSize: "var(--text-h2)" }}
          >
            {heading}
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {items.map((item) => (
            <figure
              key={item.title}
              className="group overflow-hidden rounded-[var(--radius-xl)] border border-border bg-card shadow-[var(--shadow-subtle)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-deep">
                <Image
                  src={item.imagePath}
                  alt={item.alt}
                  width={960}
                  height={600}
                  loading="lazy"
                  unoptimized
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-navy-deep/85 via-navy-deep/20 to-transparent"
                />
                <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-navy-deep/75 px-2.5 py-0.5 text-[0.62rem] font-medium tracking-wider text-silver uppercase backdrop-blur-xs">
                  Placeholder
                </span>
              </div>
              <figcaption className="p-5">
                <h3 className="font-display text-base font-semibold text-card-foreground">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {item.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </Section>
  );
}
