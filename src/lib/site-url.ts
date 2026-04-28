/** Canonical site origin for sitemap, robots, and metadata. */
export function getSiteBaseUrl(): string {
  const fromAuth = process.env.AUTH_URL?.replace(/\/$/, "");
  if (fromAuth) return fromAuth;
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/^https?:\/\//, "")}`;
  }
  return "http://localhost:3000";
}
