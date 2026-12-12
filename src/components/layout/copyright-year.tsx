import { cacheLife } from "next/cache";

/** Cached for a day so the year stays current without making the page dynamic. */
export async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
