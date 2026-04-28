/** Edit this list anytime — optional logo URLs can be swapped for static assets in /public. */
export type SponsorEntry = {
  name: string;
  href?: string;
  description: string;
};

export const SPONSORS_LIST: SponsorEntry[] = [
  {
    name: "Your brand here",
    description:
      "We reserve space for gyms, podcasts, apparel, or recovery brands that align with the community.",
  },
  {
    name: "Contact us for placement",
    href: "mailto:hello@example.com",
    description:
      "Custom packages bundle hero placements, newsletter mentions, and our Sponsored-by page listing.",
  },
];
