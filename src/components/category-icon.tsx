import type { ContentCategory } from "@prisma/client";

const svgProps = {
  fill: "none" as const,
  viewBox: "0 0 24 24",
  stroke: "currentColor" as const,
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Small line icons for sidebar / chips — uses `currentColor`. */
export function CategoryIcon({
  category,
  className = "size-5 shrink-0",
}: {
  category: ContentCategory | "all";
  className?: string;
}) {
  switch (category) {
    case "all":
      return (
        <svg {...svgProps} className={className} aria-hidden>
          <rect x="4" y="4" width="7" height="7" rx="1" />
          <rect x="13" y="4" width="7" height="7" rx="1" />
          <rect x="4" y="13" width="7" height="7" rx="1" />
          <rect x="13" y="13" width="7" height="7" rx="1" />
        </svg>
      );
    case "boxing":
      return (
        <svg {...svgProps} className={className} aria-hidden>
          <path d="M9 5h6l2 4v6a2 2 0 0 1-2 2h-1v3H8v-3H7a2 2 0 0 1-2-2V9l2-4h2z" />
          <path d="M9 11h6" />
        </svg>
      );
    case "wrestling":
      return (
        <svg {...svgProps} className={className} aria-hidden>
          <circle cx="9" cy="10" r="3.5" />
          <circle cx="15" cy="10" r="3.5" />
          <path d="M10.5 12.5c1.5 2 2.5 2 3.5 0" />
        </svg>
      );
    case "bjj":
      return (
        <svg {...svgProps} className={className} aria-hidden>
          <path d="M12 4L4 14l8 6 8-6-8-10z" />
          <path d="M8 14l4 3 4-3" />
        </svg>
      );
    case "kickboxing":
      return (
        <svg {...svgProps} className={className} aria-hidden>
          <circle cx="10" cy="7" r="3" />
          <path d="M7 20V11h6v9M13 11l6-2v6l-6 2" />
        </svg>
      );
    case "muay_thai":
      return (
        <svg {...svgProps} className={className} aria-hidden>
          <circle cx="11" cy="6.5" r="2.8" />
          <path d="M8 20V10l3-1 4 1v10M14 10l5-4 2 3-5 4" />
        </svg>
      );
    case "mma":
      return (
        <svg {...svgProps} className={className} aria-hidden>
          <path d="M12 3l8.5 5v8L12 21l-8.5-5V8L12 3z" />
          <path d="M12 8v8M8 10.5l8 3M8 13.5l8-3" />
        </svg>
      );
    case "taekwondo":
      return (
        <svg {...svgProps} className={className} aria-hidden>
          <circle cx="10" cy="6" r="2.5" />
          <path d="M10 8.5V13M7 20l3-7 3 7M14 13l5-6 2 2-4 5" />
        </svg>
      );
    case "karate":
      return (
        <svg {...svgProps} className={className} aria-hidden>
          <circle cx="12" cy="7" r="2.5" />
          <path d="M12 9.5V14M9 20l3-6 3 6M7 12h10" />
        </svg>
      );
    case "mobility":
      return (
        <svg {...svgProps} className={className} aria-hidden>
          <path d="M6 20c2-6 4-8 6-8s4 2 6 8M8 8c2 2 4 2 6 0M10 4h4" />
        </svg>
      );
    case "snc":
      return (
        <svg {...svgProps} className={className} aria-hidden>
          <path d="M4 12h16M8 8v8M16 8v8M6 6h12v12H6V6z" />
        </svg>
      );
    default:
      return (
        <svg {...svgProps} className={className} aria-hidden>
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
}
