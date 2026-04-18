/**
 * Site branding — single source of truth for name, domain, and contact.
 * Override the public URL with NEXT_PUBLIC_SITE_URL in env (e.g. Vercel).
 */
export const BRAND = {
  /** Short product name */
  name: "DocZip",
  /** Primary domain (no protocol) */
  domain: "doczip.in",
  /** In-browser URL bar style */
  urlBar: "doczip.in",
  tagline: "Your files stay yours.",
  contactEmail: "hello@doczip.in",
};

export function siteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (fromEnv && String(fromEnv).trim()) return String(fromEnv).trim().replace(/\/$/, "");
  return `https://${BRAND.domain}`;
}

/** Page titles for metadata */
export function brandTitle(suffix) {
  return suffix ? `${BRAND.name} — ${suffix}` : `${BRAND.name} — ${BRAND.tagline}`;
}
