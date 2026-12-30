"use client";

import * as React from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { MediaFallback } from "./MediaFallback";

export interface VideoSources {
  webm?: string;
  mp4?: string;
}

export interface BackgroundVideoProps {
  sources?: VideoSources;
  poster: string;
  posterAlt?: string;
  width?: number;
  height?: number;
  /** Keep false for above-the-fold hero videos; set true for below-the-fold sections. */
  lazy?: boolean;
  loop?: boolean;
  autoPlay?: boolean;
  /** Adds a subtle corporate scrim so foreground text remains legible. */
  overlay?: "none" | "subtle" | "navy" | "strong";
  /** Renders a WCAG 2.2.2 Pause/Play control whenever a video source is active. */
  showPlaybackControl?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const OVERLAY_CLASSES = {
  none: "",
  subtle: "bg-navy-deep/35",
  navy: "bg-gradient-to-b from-navy-deep/75 via-navy-deep/55 to-navy-deep/85",
  strong: "bg-gradient-to-r from-navy-deep/92 via-navy-deep/72 to-navy-deep/48",
} as const;

/**
 * Reusable Cinematic Background Video Container.
 *
 * Features:
 * - MP4 + WebM multi-source playback with `muted`, `playsInline`, `loop`
 * - Poster-first rendering & graceful fallback when video sources are missing or fail
 * - Explicit `width`/`height` dimensions to avoid CLS
 * - `loading="lazy"` + `IntersectionObserver` deferral for below-the-fold videos
 * - Live `prefers-reduced-motion: reduce` detection & listener
 * - Accessible Pause / Play toggle (no `aria-pressed` when label toggles)
 */
export function BackgroundVideo({
  sources,
  poster,
  posterAlt = "PKM CORPORATIONS architectural visual backdrop",
  width = 1600,
  height = 900,
  lazy = false,
  loop = true,
  autoPlay = true,
  overlay = "navy",
  showPlaybackControl = true,
  className,
  children,
}: BackgroundVideoProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  const hasVideoSource = Boolean(sources?.webm || sources?.mp4);
  const [shouldLoad, setShouldLoad] = React.useState(!lazy);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);
  const [isPaused, setIsPaused] = React.useState(false);
  const [isVideoReady, setIsVideoReady] = React.useState(false);
  const [hasVideoError, setHasVideoError] = React.useState(false);
  const [hasPosterError, setHasPosterError] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (reduced: boolean) => {
      setPrefersReducedMotion(reduced);
      if (reduced && videoRef.current) {
        videoRef.current.pause();
        setIsPaused(true);
      }
    };
    sync(mq.matches);
    const handler = (event: MediaQueryListEvent) => sync(event.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  React.useEffect(() => {
    if (!lazy || shouldLoad || !containerRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [lazy, shouldLoad]);

  const canPlayVideo =
    hasVideoSource && shouldLoad && !hasVideoError && !prefersReducedMotion;

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => {
        setIsPaused(true);
      });
      setIsPaused(false);
    } else {
      video.pause();
      setIsPaused(true);
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative isolate overflow-hidden bg-navy-deep text-white",
        className
      )}
    >
      {/* Always-present poster fallback layer */}
      {!hasPosterError ? (
        <Image
          src={poster}
          alt={posterAlt}
          width={width}
          height={height}
          loading={lazy ? "lazy" : undefined}
          priority={!lazy}
          unoptimized
          onError={() => setHasPosterError(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0">
          <MediaFallback kind="video" />
        </div>
      )}

      {/* Optional video stream layer */}
      {canPlayVideo && (
        <video
          ref={videoRef}
          width={width}
          height={height}
          poster={poster}
          muted
          loop={loop}
          autoPlay={autoPlay}
          playsInline
          preload={lazy ? "metadata" : "auto"}
          aria-hidden="true"
          onCanPlay={() => setIsVideoReady(true)}
          onError={() => setHasVideoError(true)}
          {...(lazy ? ({ loading: "lazy" } as Record<string, string>) : {})}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
            isVideoReady ? "opacity-100" : "opacity-0"
          )}
        >
          {sources?.webm && <source src={sources.webm} type="video/webm" />}
          {sources?.mp4 && <source src={sources.mp4} type="video/mp4" />}
        </video>
      )}

      {/* Readability overlay */}
      {overlay !== "none" && (
        <div
          className={cn("absolute inset-0", OVERLAY_CLASSES[overlay])}
          aria-hidden="true"
        />
      )}

      {/* Foreground content */}
      <div className="relative z-10 h-full w-full">{children}</div>

      {/* Accessible Pause/Play control when video playback is active */}
      {showPlaybackControl && hasVideoSource && !hasVideoError && !prefersReducedMotion && (
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPaused ? "Play background video" : "Pause background video"}
          className="absolute bottom-4 right-4 z-20 inline-flex h-9 items-center gap-1.5 rounded-full border border-white/25 bg-navy-deep/75 px-3 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:border-gold/60 hover:bg-navy-midnight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {isPaused ? (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Play</span>
            </>
          ) : (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pause</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
