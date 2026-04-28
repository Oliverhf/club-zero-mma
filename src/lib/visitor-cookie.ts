import { cookies } from "next/headers";

export const VISITOR_COOKIE = "cz_vid";

export async function readVisitorId(): Promise<string | null> {
  const store = await cookies();
  return store.get(VISITOR_COOKIE)?.value ?? null;
}
