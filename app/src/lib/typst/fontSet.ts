/**
 * The fonts a document is compiled against, and the rewriting that decides
 * which ones it can reach. Shared by the browser renderer and the build step
 * that pre-renders the template gallery, so the two cannot drift apart.
 *
 * Fonts are downloaded before the compiler can start, so the set is kept to
 * what the templates actually resolve to. Every family the sources name is
 * rewritten to New Computer Modern below; Libertinus is Typst's own default,
 * which anything unrecognised falls back to; DejaVu Sans Mono carries `raw`
 * blocks. Loading Typst's full asset set instead costs 10.7 MB, most of it
 * maths faces and CJK that a resume never reaches.
 */

const TYPST_FONT_BASE =
  "https://cdn.jsdelivr.net/gh/typst/typst-assets@v0.13.1/files/fonts/";

export const CORE_FONT_URLS = [
  "NewCM10-Regular.otf",
  "NewCM10-Bold.otf",
  "NewCM10-Italic.otf",
  "NewCM10-BoldItalic.otf",
  "LibertinusSerif-Regular.otf",
  "LibertinusSerif-Bold.otf",
  "LibertinusSerif-Italic.otf",
  "LibertinusSerif-BoldItalic.otf",
  "DejaVuSansMono.ttf",
  "DejaVuSansMono-Bold.ttf",
].map((file) => TYPST_FONT_BASE + file);

/** Faces fetched only for a document that reaches them. */
export type FontExtra = "cjk" | "fa6" | "fa7";

const FA6_BASE = "https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.7.2/webfonts/";
// Font Awesome 7 ships no TTF, and Typst cannot read WOFF2.
const FA7_BASE = "https://cdn.jsdelivr.net/gh/FortAwesome/Font-Awesome@7.0.0/otfs/";

const EXTRA_FONT_URLS: Record<FontExtra, string[]> = {
  cjk: [
    "https://cdn.jsdelivr.net/gh/typst/typst-dev-assets@v0.13.1/files/fonts/NotoSerifCJKsc-Regular.otf",
  ],
  fa6: ["fa-solid-900.ttf", "fa-regular-400.ttf", "fa-brands-400.ttf"].map((file) => FA6_BASE + file),
  fa7: [
    "Font Awesome 7 Free-Solid-900.otf",
    "Font Awesome 7 Free-Regular-400.otf",
    "Font Awesome 7 Brands-Regular-400.otf",
  ].map((file) => FA7_BASE + encodeURIComponent(file)),
};

const CJK_RANGE =
  /[\u1100-\u11ff\u2e80-\u9fff\ua960-\ua97f\uac00-\ud7ff\uf900-\ufaff\ufe30-\ufe4f\uff00-\uffef]/;

/**
 * Templates that draw icons through @preview/fontawesome 0.5 or older, which
 * always use Font Awesome 6. Without the faces every icon renders as a
 * missing-glyph box.
 */
const FA6_IMPORTS = /@preview\/(metronic:|impressive-impression:|fontawesome:0\.[0-5]\.)/;
/**
 * fontawesome 0.6+, directly or through modern-cv and neat-cv, defaults to 7.
 * modern-cv pins 6 inside the package, but that pin never reaches the document.
 */
const FA7_DEFAULT_IMPORTS = /@preview\/(modern-cv:|neat-cv:|fontawesome:(0\.([6-9]|\d{2,})|[1-9]\d*)\.)/;

/** Majors picked by the document's own `fa-version` calls, skipping commented-out ones. */
function pinnedMajors(source: string) {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  return new Set([...code.matchAll(/fa-version\(\s*"(\d+)"\s*\)/g)].map((match) => match[1]));
}

export function fontExtrasFor(source: string): FontExtra[] {
  const extras = new Set<FontExtra>();
  if (CJK_RANGE.test(source)) extras.add("cjk");
  if (FA6_IMPORTS.test(source)) extras.add("fa6");
  if (FA7_DEFAULT_IMPORTS.test(source)) {
    // A pin applies to every 0.6+ icon after it; switching back needs 7 again.
    const pins = pinnedMajors(source);
    if (pins.has("6")) extras.add("fa6");
    if (!pins.has("6") || pins.has("7")) extras.add("fa7");
  }
  return [...extras];
}

// The compiler waits on these downloads, so a stalled one must give up.
const FONT_DEADLINE_MS = 30_000;

// sfnt signatures: TrueType, CFF OpenType, Apple TrueType, font collection.
const FONT_SIGNATURES = new Set(["\0\x01\0\0", "OTTO", "true", "ttcf"]);

function isFontFile(bytes: Uint8Array) {
  return FONT_SIGNATURES.has(String.fromCharCode(...bytes.subarray(0, 4)));
}

/**
 * Downloads each set of extra faces on its own, so one that fails (a CDN
 * outage, an error page, a stall) is left out without costing the others or
 * the compiler. The Typst loader would pass an error page on as a font.
 */
export async function fetchFontExtras(
  extras: FontExtra[],
  fetcher: typeof fetch = fetch,
) {
  const settled = await Promise.allSettled(
    extras.map((extra) =>
      Promise.all(
        EXTRA_FONT_URLS[extra].map(async (url) => {
          const response = await fetcher(url, {
            signal: AbortSignal.timeout(FONT_DEADLINE_MS),
          });
          if (!response.ok) throw new Error(`${response.status} ${url}`);
          const bytes = new Uint8Array(await response.arrayBuffer());
          if (!isFontFile(bytes)) throw new Error(`Not a font: ${url}`);
          return bytes;
        }),
      ),
    ),
  );
  const loaded = new Map<FontExtra, Uint8Array[]>();
  const failed: FontExtra[] = [];
  settled.forEach((result, i) => {
    if (result.status === "fulfilled") loaded.set(extras[i]!, result.value);
    else failed.push(extras[i]!);
  });
  return { loaded, failed };
}

export function normalizeTypstSource(source: string) {
  return source
    .replace(/"Source Sans Pro"/gi, '"New Computer Modern"')
    .replace(/"Source Sans 3"/gi, '"New Computer Modern"')
    .replace(/"Roboto"/gi, '"New Computer Modern"')
    .replace(/"Open Sans"/gi, '"New Computer Modern"');
}
