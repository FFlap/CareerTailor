/** Pages typeset from the demo profile, captured from the editor preview. */
export const PAGES = {
  google: { template: "Simple Technical Resume", paper: "a4" },
  "google-letter": { template: "Neat CV Letter", paper: "letter" },
  shopify: { template: "Modern CV", paper: "a4" },
  "shopify-letter": { template: "Modern CV Cover", paper: "a4" },
  airbnb: { template: "Basic Resume", paper: "letter" },
  "airbnb-letter": { template: "Modern CV Cover Alt", paper: "a4" },
  figma: { template: "Neat CV", paper: "letter" },
  oscar: { template: "Modern CV", paper: "a4" },
} as const;

export type PageName = keyof typeof PAGES;

export const PAPER = {
  a4: { width: 595, height: 842 },
  letter: { width: 612, height: 792 },
} as const;
