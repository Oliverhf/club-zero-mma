/** Tiny class merge helper — avoids adding clsx dependency for conditional Tailwind strings. */
export function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}
