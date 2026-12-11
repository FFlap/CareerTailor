import { cn } from "@/lib/utils";

/** A focus ring with at least 3:1 contrast against the page in both themes. */
export const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-slate-400 dark:focus-visible:ring-offset-slate-950";

export const PRIMARY = cn(
  "inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-md bg-slate-900 px-4 text-[13px] font-medium text-white transition-colors hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white",
  FOCUS,
);

export const SECONDARY = cn(
  "inline-flex h-10 items-center whitespace-nowrap rounded-md border border-slate-200 bg-white px-4 text-[13px] text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900",
  FOCUS,
);

export const QUIET = cn(
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13px] text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100",
  FOCUS,
);

/** Stops a moving element; hidden when the system already asks for no motion. */
export function MotionToggle({
  playing,
  onToggle,
  label,
  className,
}: {
  playing: boolean;
  onToggle: () => void;
  label: string;
  className?: string;
}) {
  const action = playing ? "Pause" : "Play";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${action} ${label}`}
      className={cn(QUIET, "-ml-2.5 motion-reduce:hidden", className)}
    >
      <svg viewBox="0 0 12 12" aria-hidden className="h-3 w-3" fill="currentColor">
        {playing ? <path d="M3 2h2v8H3zM7 2h2v8H7z" /> : <path d="M3.5 1.75v8.5L10 6z" />}
      </svg>
      {action}
    </button>
  );
}
