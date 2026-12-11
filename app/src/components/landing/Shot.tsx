import { useEffect, useRef, useState } from "react";

import { PAGES, PAPER, type PageName } from "@/components/landing/pages";
import { MotionToggle } from "@/components/landing/ui";
import { useReducedMotion } from "@/components/landing/useReducedMotion";
import { cn } from "@/lib/utils";

const FRAME =
  "overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900";

const SHOT_SIZES = "(min-width: 1216px) 1152px, calc(100vw - 2.5rem)";

/** Captured at 1440×900 CSS pixels (or a crop of that); each ships at 1× and 2×. */
export function Shot({
  name,
  alt,
  width = 1440,
  height = 900,
  priority = false,
  sizes = SHOT_SIZES,
  className,
}: {
  name: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  return (
    <div className={cn(FRAME, className)}>
      <img
        src={`/landing/${name}-${width}.webp`}
        srcSet={`/landing/${name}-${width}.webp ${width}w, /landing/${name}-${width * 2}.webp ${width * 2}w`}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className="block h-auto w-full"
      />
    </div>
  );
}

/**
 * A screen recording of the product, filmed at 1280×800 CSS pixels. Its first frame is a
 * responsive still; the clip is added as it nears the viewport and plays only while in view.
 * With reduced motion the still is all that shows.
 */
export function ShotVideo({ name, alt, label }: { name: string; alt: string; label: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotion();
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [showing, setShowing] = useState(false);
  const [broken, setBroken] = useState(false);
  // The clip only exists while it may play, so nothing downloads early or under reduced motion.
  const animated = near && !reducedMotion && !broken;

  useEffect(() => {
    const el = frame.current;
    if (!el || reducedMotion) return;
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setNear(true);
        nearby.disconnect();
      },
      { rootMargin: "600px 0px" },
    );
    // The middle band, so a tall clip on a short screen still counts as in view.
    const seen = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), {
      rootMargin: "-25% 0px -25% 0px",
    });
    nearby.observe(el);
    seen.observe(el);
    return () => {
      nearby.disconnect();
      seen.disconnect();
    };
  }, [reducedMotion]);

  // A clip added back later fades in from the still again.
  useEffect(() => {
    if (!animated) setShowing(false);
  }, [animated]);

  const play = (clip: HTMLVideoElement) =>
    clip.play().catch((error: unknown) => {
      // Autoplay blocked (Low Power Mode, browser settings): offer Play, not a dead Pause.
      // An AbortError is only a pause from scrolling away.
      if (error instanceof DOMException && error.name === "NotAllowedError") setStopped(true);
    });

  useEffect(() => {
    const clip = video.current;
    if (!clip) return;
    if (inView && !stopped) play(clip);
    else clip.pause();
  }, [animated, inView, stopped]);

  const toggle = () => {
    const clip = video.current;
    // Started inside the click, so a browser that blocked autoplay lets it run.
    if (stopped && inView && clip) play(clip);
    setStopped(!stopped);
  };

  return (
    <div>
      <div ref={frame} className={cn(FRAME, "relative")}>
        <img
          src={`/landing/${name}-1280.webp`}
          srcSet={`/landing/${name}-1280.webp 1280w, /landing/${name}-2560.webp 2560w`}
          sizes={SHOT_SIZES}
          width={1280}
          height={800}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full"
        />
        {/* The still above carries the description; this only animates it. */}
        {animated && (
          <video
            ref={video}
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            aria-hidden
            tabIndex={-1}
            onPlaying={() => setShowing(true)}
            className={cn(
              "absolute inset-0 h-full w-full transition-opacity duration-300",
              showing ? "opacity-100" : "opacity-0",
            )}
          >
            <source src={`/landing/${name}-1280.mp4`} type="video/mp4" media="(max-width: 767px)" />
            {/* The browser reports a clip that can't play here, on the last source it tried. */}
            <source src={`/landing/${name}-2304.mp4`} type="video/mp4" onError={() => setBroken(true)} />
          </video>
        )}
      </div>
      {!broken && (
        <div className="mt-3 flex justify-end">
          <MotionToggle playing={!stopped} onToggle={toggle} label={label} />
        </div>
      )}
    </div>
  );
}

/** One typeset page, exported at 480 and 960 pixels wide. */
export function PageImage({
  name,
  alt,
  sizes,
  priority = false,
  className,
}: {
  name: PageName;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const paper = PAPER[PAGES[name].paper];
  return (
    <img
      src={`/landing/pages/${name}-480.webp`}
      srcSet={`/landing/pages/${name}-480.webp 480w, /landing/pages/${name}-960.webp 960w`}
      sizes={sizes}
      width={paper.width}
      height={paper.height}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={cn(
        "block h-auto rounded-[2px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06),0_8px_24px_-12px_rgba(15,23,42,0.25)] ring-1 ring-slate-900/5",
        className,
      )}
    />
  );
}
