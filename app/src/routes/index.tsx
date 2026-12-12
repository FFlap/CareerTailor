import { useAuth } from "@clerk/tanstack-react-start";
import { Link, Navigate, createFileRoute } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookies } from "@tanstack/react-start/server";
import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from "react";

import { PageFan } from "@/components/landing/PageFan";
import { hasSessionHint, parseCookieHeader } from "@/components/landing/sessionHint";
import { PageImage, Shot, ShotVideo } from "@/components/landing/Shot";
import { TailorShowcase } from "@/components/landing/TailorShowcase";
import { TemplateMarquee } from "@/components/landing/TemplateMarquee";
import { FOCUS, PRIMARY, QUIET, SECONDARY } from "@/components/landing/ui";
import { useReveal } from "@/components/landing/useReveal";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";

const LIBRARY = "/documents";
// Past this, a hinted visitor whose Clerk never loads (blocked script, outage) gets the page.
const CLERK_WAIT_MS = 3000;

const readSessionHint = createIsomorphicFn()
  .server(() => hasSessionHint(Object.entries(getCookies())))
  .client(() => hasSessionHint(parseCookieHeader(document.cookie)));

export const Route = createFileRoute("/")({
  loader: () => ({ sessionHint: readSessionHint() }),
  head: () => ({
    meta: [
      { title: "CareerTailor: a tailored resume for every job" },
      {
        name: "description",
        content:
          "Paste a job posting and get a resume and cover letter written for that role from your own experience. Check your score, edit any line and download a PDF.",
      },
    ],
  }),
  component: LandingPage,
});

const HEADLINE = ["Your", "resume,", "rewritten", "for"];
const MARKED = ["every", "job."];
const WORD_MS = 70;
// The review panel, cropped from the editor at 1440×900.
const REVIEW = { width: 660, height: 552 };

/** Signed-in visitors go to their library, on Clerk's word rather than a cookie's. */
function LandingPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const { sessionHint } = Route.useLoaderData();
  const [gaveUp, setGaveUp] = useState(false);
  const waiting = sessionHint && !isLoaded;

  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(() => setGaveUp(true), CLERK_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [waiting]);

  if (isSignedIn) return <Navigate to={LIBRARY} replace />;
  // The cookie can outlive the session, so wait for Clerk instead of flashing this page.
  if (waiting && !gaveUp) return null;
  return <Landing />;
}

function Landing() {
  const revealRoot = useReveal<HTMLDivElement>();

  return (
    <div
      ref={revealRoot}
      className="min-h-screen overflow-x-clip bg-white font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100"
    >
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
        <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link to="/" aria-label="CareerTailor home" className={cn(FOCUS, "rounded-md text-slate-900 dark:text-slate-50")}>
            <Logo />
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
            <a href="#how-it-works" className={cn(QUIET, "hidden sm:inline-flex")}>
              How it works
            </a>
            <Link to="/templates" className={cn(QUIET, "hidden sm:inline-flex")}>
              Templates
            </Link>
            <Link to="/sign-in" className={QUIET}>
              Sign in
            </Link>
            <Link to="/sign-up" className={cn(PRIMARY, "ml-1 h-8 px-3")}>
              Get started
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section>
          <div className="relative mx-auto max-w-6xl px-5 pt-16 text-center sm:px-8 sm:pt-16">
            <h1 className="mx-auto max-w-[13ch] text-balance font-display text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[4rem] lg:text-[4.75rem]">
              {HEADLINE.map((word, index) => (
                <Fragment key={word}>
                  <Word index={index}>{word}</Word>{" "}
                </Fragment>
              ))}
              <span
                className="lp-mark lp-mark-in"
                style={{ "--mark-delay": `${(HEADLINE.length + MARKED.length) * WORD_MS + 650}ms` } as CSSProperties}
              >
                {MARKED.map((word, index) => (
                  <Fragment key={word}>
                    {index > 0 && " "}
                    <Word index={HEADLINE.length + index}>{word}</Word>
                  </Fragment>
                ))}
              </span>
            </h1>
            <p
              className="lp-fade mx-auto mt-6 max-w-[44ch] text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-400"
              style={{ "--delay": "450ms" } as CSSProperties}
            >
              Paste a job posting. Get a resume and cover letter written for that role, from
              the experience you already have.
            </p>
            <div
              className="lp-fade mt-8 flex flex-wrap items-center justify-center gap-3"
              style={{ "--delay": "550ms" } as CSSProperties}
            >
              <Link to="/sign-up" className={cn(PRIMARY, "group")}>
                Get started
                <Arrow />
              </Link>
              <Link to="/templates" className={SECONDARY}>
                See templates
              </Link>
            </div>
          </div>
          <div className="relative mt-12 sm:mt-14">
            <PageFan />
          </div>
        </section>

        <section
          id="how-it-works"
          className="scroll-mt-14 border-y border-slate-200 bg-slate-50 py-20 sm:py-28 dark:border-slate-800 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Heading lead="Made for the job." data-reveal="">
              Pick a saved posting and get a resume and cover letter written for it.
            </Heading>
            <div className="mt-14 sm:mt-16" data-reveal="">
              <TailorShowcase />
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Heading lead="Edit anything." align="center" data-reveal="">
              Change a line, see the page update, then download the PDF.
            </Heading>
            <div className="lp-tilt mt-14 sm:mt-16" data-reveal="">
              <ShotVideo
                name="editor-demo"
                label="demo"
                alt="The CareerTailor editor: a resume bullet is rewritten in the fields on the left, the page on the right updates, and the PDF is downloaded"
              />
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16">
            <Heading lead="Know where you stand." data-reveal="">
              Get a score and clear notes on what to fix before you apply.
            </Heading>
            <div
              data-reveal=""
              style={{ "--delay": "120ms" } as CSSProperties}
              className="w-full max-w-[600px] justify-self-center lg:justify-self-end"
            >
              <Shot
                name="review"
                width={REVIEW.width}
                height={REVIEW.height}
                sizes="(min-width: 640px) 600px, calc(100vw - 2.5rem)"
                alt="A resume review: an overall score, then scores and notes for ATS format, readability, impact and keyword match"
              />
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Heading lead="Every job in one place." data-reveal="">
              Save postings from LinkedIn, Indeed and Glassdoor, and see where each one stands.
            </Heading>
            <div className="relative mt-14 sm:mt-16 lg:pr-16" data-reveal="">
              <Shot
                name="applications"
                sizes="(min-width: 1216px) 1088px, calc(100vw - 2.5rem)"
                alt="The Applications list: saved jobs with their company, stage and the date each was added"
              />
              <img
                src="/landing/extension-420.webp"
                srcSet="/landing/extension-420.webp 420w, /landing/extension-840.webp 840w"
                sizes="(min-width: 1024px) 380px, 420px"
                width={420}
                height={250}
                alt="The CareerTailor Chrome extension saving a Senior Frontend Engineer posting from LinkedIn"
                loading="lazy"
                decoding="async"
                className="mx-auto mt-6 block h-auto w-full max-w-[420px] rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.06),0_24px_48px_-24px_rgba(15,23,42,0.35)] lg:absolute lg:-bottom-8 lg:right-0 lg:mt-0 lg:w-[380px] dark:border-slate-800"
              />
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Heading lead="Look sharp on paper." align="center" data-reveal="">
              Pick a clean, professional template, or bring your own.
            </Heading>
          </div>
          <div className="mt-14 sm:mt-16" data-reveal="">
            <TemplateMarquee />
          </div>
        </section>

        <section className="relative overflow-hidden border-t border-slate-200 dark:border-slate-800">
          <div className="mx-auto max-w-6xl px-5 pt-24 text-center sm:px-8 sm:pt-32" data-reveal="">
            <h2 className="mx-auto max-w-[18ch] text-balance font-display text-4xl font-semibold leading-[1.04] tracking-[-0.03em] sm:text-[3.5rem]">
              Your next job deserves{" "}
              <span className="lp-mark lp-mark-reveal whitespace-nowrap">its own resume.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-[40ch] text-base leading-relaxed text-slate-600 dark:text-slate-400">
              Set up your profile once, then tailor it to every job you apply for.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link to="/sign-up" className={cn(PRIMARY, "group")}>
                Get started
                <Arrow />
              </Link>
              <Link to="/templates" className={SECONDARY}>
                See templates
              </Link>
            </div>
          </div>
          <div className="relative mx-auto mt-16 flex h-[180px] max-w-3xl justify-center sm:h-[240px]" aria-hidden>
            {(["shopify", "google", "airbnb"] as const).map((page, index) => (
              <div
                key={page}
                className={cn(
                  "absolute top-0 w-[40%] max-w-[260px]",
                  index === 0 && "-translate-x-[70%] rotate-[-5deg]",
                  index === 1 && "z-10",
                  index === 2 && "translate-x-[70%] rotate-[5deg]",
                )}
              >
                <div data-reveal="" style={{ "--delay": `${[140, 0, 140][index]}ms` } as CSSProperties}>
                  <PageImage name={page} alt="" sizes="260px" className="w-full" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-[13px] text-slate-500 sm:px-8 dark:text-slate-400">
          <Logo size="sm" className="text-slate-900 dark:text-slate-100" />
          <div className="flex items-center gap-5">
            <Link to="/templates" className={cn(FOCUS, "rounded-sm transition-colors hover:text-slate-900 dark:hover:text-slate-100")}>
              Templates
            </Link>
            <Link to="/sign-in" className={cn(FOCUS, "rounded-sm transition-colors hover:text-slate-900 dark:hover:text-slate-100")}>
              Sign in
            </Link>
            <Link to="/sign-up" className={cn(FOCUS, "rounded-sm transition-colors hover:text-slate-900 dark:hover:text-slate-100")}>
              Get started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Word({ index, children }: { index: number; children: ReactNode }) {
  return (
    <span className="lp-word" style={{ "--i": index } as CSSProperties}>
      {children}
    </span>
  );
}

/** One heading in two tones: the claim, then what it means for you. */
function Heading({
  lead,
  children,
  align = "start",
  ...rest
}: {
  lead: string;
  children: ReactNode;
  align?: "start" | "center";
  "data-reveal"?: string;
}) {
  return (
    <h2
      {...rest}
      className={cn(
        "max-w-[32ch] text-balance font-display text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[2rem]",
        align === "center" && "mx-auto max-w-[36ch] text-center",
      )}
    >
      {lead} <span className="text-slate-500 dark:text-slate-400">{children}</span>
    </h2>
  );
}

function Arrow() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
    >
      <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
