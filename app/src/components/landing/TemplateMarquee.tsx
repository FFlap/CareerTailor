import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import { PAGES, type PageName } from "@/components/landing/pages";
import { PageImage } from "@/components/landing/Shot";
import { FOCUS, MotionToggle } from "@/components/landing/ui";
import { useReducedMotion } from "@/components/landing/useReducedMotion";
import { cn } from "@/lib/utils";

const ORDER: PageName[] = [
  "google",
  "google-letter",
  "shopify",
  "figma",
  "shopify-letter",
  "airbnb",
  "airbnb-letter",
];

/**
 * Pages drift past on a loop. Paused, or with reduced motion, it becomes a plain
 * scrolling row aligned to the page column, each template shown once.
 */
export function TemplateMarquee() {
  const [stopped, setStopped] = useState(false);
  // The page the stilled row begins with.
  const [start, setStart] = useState(0);
  const reducedMotion = useReducedMotion();
  // CSS already stills it for reduced motion; this makes the row reachable by keyboard.
  const still = stopped || reducedMotion;
  const frameRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const shown = [...ORDER.slice(start), ...ORDER.slice(0, start)];

  function toggle() {
    const frame = frameRef.current;
    const list = listRef.current;
    if (stopped || !frame || !list) {
      setStopped(false);
      setStart(0);
      // A scroll left over from the still row would shift the loop and expose its end.
      if (frame) frame.scrollLeft = 0;
      return;
    }
    // Pausing keeps the pages where they were: the row restarts at the leftmost
    // page in view, scrolled by however much of it was cut off.
    const left = frame.getBoundingClientRect().left;
    const items = [...list.children];
    const first = Math.max(
      0,
      items.findIndex((item) => item.getBoundingClientRect().right > left),
    );
    const cut = items[first]!.getBoundingClientRect().left - left;
    flushSync(() => {
      setStart(first % ORDER.length);
      setStopped(true);
    });
    frame.scrollLeft = parseFloat(getComputedStyle(list).paddingLeft) - cut;
  }

  return (
    <div data-still={stopped || undefined} className="group/marquee">
      <div
        ref={frameRef}
        role="region"
        aria-label="Templates"
        tabIndex={still ? 0 : undefined}
        className={cn("lp-marquee-frame py-2", FOCUS)}
      >
        {/* Bottom-aligned so Letter and A4 pages share a baseline and captions line up. */}
        <ul ref={listRef} className="lp-marquee flex w-max items-end gap-6">
          {/* Three sets, so the loop still covers screens wider than one set. */}
          {[...shown, ...shown, ...shown].map((name, index) => {
            const set = Math.floor(index / ORDER.length);
            const copy = set > 0;
            const { template } = PAGES[name];
            return (
              <li
                key={`${name}-${set}`}
                aria-hidden={copy || undefined}
                className={cn(
                  "w-[200px] shrink-0 sm:w-[232px]",
                  copy && "group-data-[still]/marquee:hidden motion-reduce:hidden",
                )}
              >
                <PageImage
                  name={name}
                  alt={copy ? "" : `A page in the ${template} template`}
                  sizes="232px"
                  className="w-full"
                />
                <p className="mt-3 text-[13px] text-slate-500 dark:text-slate-400">{template}</p>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mx-auto mt-6 flex max-w-6xl justify-end px-5 sm:px-8">
        <MotionToggle
          playing={!stopped}
          onToggle={toggle}
          label="templates"
          className="-mr-2.5 ml-0"
        />
      </div>
    </div>
  );
}
