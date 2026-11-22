import type { ArticlePage } from "@/lib/api";
import { apiGet } from "@/lib/server-api";

// The API has no count of unread articles, so the queue counts them by
// reading the unread list a page at a time, up to MAX_PAGES pages.
const PAGE = 100;
const MAX_PAGES = 10;

/** How many articles are unread; more is true when there are more than count. */
export type UnreadCount = { count: number; more: boolean };

export async function countUnread(): Promise<UnreadCount> {
  let count = 0;
  let cursor: string | null = null;
  for (let i = 0; i < MAX_PAGES; i++) {
    const qs = new URLSearchParams({ read: "false", limit: String(PAGE) });
    if (cursor) qs.set("cursor", cursor);
    const page: ArticlePage = await apiGet<ArticlePage>(`/api/articles?${qs}`);
    count += page.items.length;
    cursor = page.nextCursor;
    if (!cursor) return { count, more: false };
  }
  return { count, more: true };
}

export function formatCount({ count, more }: UnreadCount): string {
  return more ? `${count}+` : String(count);
}
