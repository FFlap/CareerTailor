import type { CSSProperties } from "react";

import type { PageName } from "@/components/landing/pages";
import { PageImage } from "@/components/landing/Shot";
import { cn } from "@/lib/utils";

const FAN: Array<{ page: PageName; company: string }> = [
  { page: "figma", company: "Figma" },
  { page: "shopify", company: "Shopify" },
  { page: "google", company: "Google" },
  { page: "airbnb", company: "Airbnb" },
  { page: "oscar", company: "Oscar Health" },
];

/** One person's resume, rewritten for five jobs, dealt out from a single stack. */
export function PageFan() {
  const middle = (FAN.length - 1) / 2;
  return (
    <div
      role="img"
      aria-label="Five versions of the same resume, each written for a different company"
      className="lp-fan relative mx-auto h-[68vw] max-w-6xl overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)] sm:h-[340px] xl:h-[420px]"
    >
      {FAN.map(({ page, company }, index) => {
        const slot = index - middle;
        const lift = Math.abs(slot);
        // The outer pair only appears once all five, labels included, fit the width.
        const outer = lift === 2;
        return (
          <div
            key={page}
            className={cn(
              "lp-fan-page absolute left-1/2 top-7 -ml-[23vw] w-[46vw] sm:top-6 sm:-ml-[110px] sm:w-[220px] xl:-ml-[140px] xl:w-[280px]",
              outer && "hidden lg:block",
            )}
            style={{ "--slot": slot, "--lift": lift, zIndex: FAN.length - lift } as CSSProperties}
          >
            <span
              className={cn(
                "absolute -top-4 z-10 rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-white shadow-sm sm:-top-3 sm:px-2.5 sm:py-1 sm:text-[11px] dark:bg-white dark:text-slate-900",
                // On the side no neighbour covers.
                slot > 0 ? "right-3" : "left-3",
              )}
            >
              {company}
            </span>
            <PageImage
              name={page}
              alt=""
              priority={!outer}
              sizes="(min-width: 1280px) 280px, (min-width: 640px) 220px, 46vw"
              className="w-full"
            />
          </div>
        );
      })}
    </div>
  );
}
