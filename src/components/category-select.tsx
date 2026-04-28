import type { ContentCategory } from "@prisma/client";
import { CATEGORY_LABEL, CATEGORY_ORDER } from "@/lib/categories";

type Props = {
  name?: string;
  id?: string;
  defaultValue?: ContentCategory;
  className?: string;
  required?: boolean;
};

export function CategorySelect({
  name = "category",
  id = "category",
  defaultValue = "boxing",
  className = "",
  required = true,
}: Props) {
  return (
    <select
      id={id}
      name={name}
      required={required}
      defaultValue={defaultValue}
      className={
        className ||
        "rounded-lg border border-border bg-canvas-elevated px-3 py-2 text-sm text-ink"
      }
    >
      {CATEGORY_ORDER.map((c) => (
        <option key={c} value={c}>
          {CATEGORY_LABEL[c]}
        </option>
      ))}
    </select>
  );
}
