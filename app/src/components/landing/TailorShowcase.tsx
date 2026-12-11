import { type CSSProperties, Fragment, type KeyboardEvent, useEffect, useRef, useState } from "react";

import { PageImage } from "@/components/landing/Shot";
import { FOCUS, MotionToggle } from "@/components/landing/ui";
import { useReducedMotion } from "@/components/landing/useReducedMotion";
import { cn } from "@/lib/utils";

const POSTINGS = [
  {
    page: "google",
    letter: "google-letter",
    company: "Google",
    role: "Senior Frontend Engineer",
    asks: ["rendering speed", "design systems", "mentoring"],
  },
  {
    page: "shopify",
    letter: "shopify-letter",
    company: "Shopify",
    role: "Staff Product Engineer",
    asks: ["safe migrations", "GraphQL", "accessibility"],
  },
  {
    page: "airbnb",
    letter: "airbnb-letter",
    company: "Airbnb",
    role: "Frontend Platform Engineer",
    asks: ["build tooling", "monorepos", "CI speed"],
  },
] as const;

const DWELL_MS = 5000;

/** One profile, three postings: a resume and a cover letter written for each. */
export function TailorShowcase() {
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  // The first highlight waits for the visitor instead of sweeping below the fold.
  const [seen, setSeen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // Choosing a posting or pressing pause hands the showcase to the visitor.
  const [stopped, setStopped] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    // In view once it crosses the middle of the screen, so a stacked showcase taller
    // than a short viewport still counts.
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { rootMargin: "-30% 0px -30% 0px" },
    );
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const cycling = inView && !hovered && !focused && !stopped && !reducedMotion;

  useEffect(() => {
    if (!cycling) return;
    const timer = window.setTimeout(
      () => setActive((index) => (index + 1) % POSTINGS.length),
      DWELL_MS,
    );
    return () => window.clearTimeout(timer);
  }, [active, cycling]);

  const select = (index: number) => {
    setActive(index);
    setStopped(true);
    setSeen(true);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const last = POSTINGS.length - 1;
    const next = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  };

  return (
    <div
      ref={root}
      className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:gap-16"
    >
      <div className="lg:pt-6">
        <div
          role="tablist"
          aria-label="Postings"
          aria-orientation="vertical"
          className="flex flex-col"
          onKeyDown={onKeyDown}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
          }}
        >
          {POSTINGS.map((posting, index) => {
            const selected = index === active;
            return (
              <button
                key={posting.page}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`tailor-tab-${posting.page}`}
                aria-selected={selected}
                aria-controls="tailor-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => select(index)}
                className={cn(
                  "group relative border-t border-slate-200 py-4 text-left transition-colors last:border-b dark:border-slate-800",
                  FOCUS,
                  selected
                    ? "text-slate-900 dark:text-slate-50"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100",
                )}
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className="text-[15px] font-medium">{posting.company}</span>
                  <span className="text-[13px]">{posting.role}</span>
                </span>
                <span
                  aria-hidden={!selected}
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none",
                    selected ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <span className="overflow-hidden">
                    {/* As tall as the longest detail, so the page below does not jump as it cycles. */}
                    <span className="block min-h-[calc(3.25em_+_0.5rem)] pt-2 text-[13px] leading-relaxed text-slate-600 sm:min-h-[calc(1.625em_+_0.5rem)] dark:text-slate-400">
                      Asks for{" "}
                      {posting.asks.map((ask, at) => (
                        <Fragment key={ask}>
                          {at > 0 && (at === posting.asks.length - 1 ? " and " : ", ")}
                          <span
                            // Remounts on every visit so the stroke sweeps again.
                            key={selected ? active : "idle"}
                            className={cn(
                              "lp-mark text-slate-900 dark:text-slate-100",
                              selected && "lp-mark-in",
                            )}
                            style={
                              {
                                "--mark-delay": `${250 + at * 220}ms`,
                                animationPlayState: seen ? "running" : "paused",
                              } as CSSProperties
                            }
                          >
                            {ask}
                          </span>
                        </Fragment>
                      ))}
                      .
                    </span>
                  </span>
                </span>
                {selected && (
                  <span className="absolute inset-x-0 -top-px h-px overflow-hidden" aria-hidden>
                    <span
                      key={`${active}-${cycling}`}
                      className={cn("block h-full bg-slate-900 dark:bg-slate-100", cycling && "lp-progress")}
                      style={{ "--duration": `${DWELL_MS}ms` } as CSSProperties}
                    />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <MotionToggle
          playing={!stopped}
          onToggle={() => setStopped((value) => !value)}
          label="postings"
          className="mt-3"
        />
      </div>

      <div
        id="tailor-panel"
        role="tabpanel"
        aria-labelledby={`tailor-tab-${POSTINGS[active].page}`}
        tabIndex={0}
        className={cn("relative mx-auto grid w-full max-w-[540px] rounded-[2px]", FOCUS)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        {POSTINGS.map((posting, index) => (
          <div
            key={posting.page}
            aria-hidden={index !== active}
            className={cn(
              "col-start-1 row-start-1 transition-[opacity,transform] duration-700 ease-out-expo motion-reduce:transition-none",
              index === active ? "z-10 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
            )}
          >
            {/* The letter lies on top, low enough that the resume's header still shows. */}
            <div className="relative pb-[16%] pr-[30%]">
              <PageImage
                name={posting.page}
                alt={`Resume for ${posting.role} at ${posting.company}`}
                sizes="(min-width: 1024px) 380px, 70vw"
                className="relative w-full -rotate-[1.5deg]"
              />
              <PageImage
                name={posting.letter}
                alt={`Cover letter for ${posting.role} at ${posting.company}`}
                sizes="(min-width: 1024px) 380px, 70vw"
                className="absolute right-0 top-[16%] w-[70%] rotate-[2deg]"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
