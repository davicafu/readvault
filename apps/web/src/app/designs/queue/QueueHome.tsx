import Link from "next/link";
import { Suspense } from "react";

import { hostname, type Article, type Collection, type TagCount } from "@/lib/api";
import { formatDate } from "@/lib/format";

import type { CollectionShelf } from "../../BrowseHome";
import { CollectionIcon, hueStyle } from "../../CollectionIcon";
import { TagLogo } from "../../TagLogo";
import { formatCount, type UnreadCount } from "./unread";

// The home shows this many tags; the rest are in the library's tag panel.
const TOP_TAGS = 12;

// What the queue needs to know about unread articles: the next few, or null
// when they could not be loaded, and their count, streamed in.
export type UnreadQueue = { next: Article[] | null; count: Promise<UnreadCount | null> };

const UNREAD_HREF = "/articles?read=false";

// QueueHome is the "queue" design's front page: what waits to be read
// comes first, then the collections, the latest saved and the top tags.
export function QueueHome({
  queue,
  shelves,
  recent,
  tags,
}: {
  queue: UnreadQueue;
  shelves: CollectionShelf[] | null;
  recent: Article[];
  tags: TagCount[];
}) {
  const topTags = [...tags].sort((a, b) => b.articles - a.articles).slice(0, TOP_TAGS);
  return (
    <div className="queue-home">
      <section className="queue" aria-labelledby="queue-heading">
        <div className="queue-head">
          <h2 id="queue-heading">
            Unread
            <Suspense fallback={<span className="queue-count queue-count-loading" aria-hidden="true" />}>
              <QueueCount count={queue.count} />
            </Suspense>
          </h2>
          <Link className="queue-all" href={UNREAD_HREF}>
            All unread articles
          </Link>
        </div>
        {queue.next === null ? (
          <p className="fine-print">The unread articles could not be loaded. Reload the page to try again.</p>
        ) : queue.next.length === 0 ? (
          <div className="queue-empty">
            <p>Nothing waits to be read. Every saved article is marked read.</p>
            <Link href="/add">Add articles</Link>
          </div>
        ) : (
          <ol className="queue-list">
            {queue.next.map((a) => (
              <QueueItem key={a.id} article={a} />
            ))}
          </ol>
        )}
      </section>

      <div className="queue-second">
        <section className="queue-section queue-collections" aria-labelledby="collections-heading">
          <div className="queue-section-head">
            <h2 id="collections-heading">Collections</h2>
            <Link href="/collections">Manage</Link>
          </div>
          {shelves === null ? (
            <p className="fine-print">The collections could not be loaded. Reload the page to try again.</p>
          ) : shelves.length === 0 ? (
            <div className="queue-empty">
              <p>Collections keep related reading together. Each article lives in one collection and keeps its tags.</p>
              <Link className="button" href="/collections">
                Create a collection
              </Link>
            </div>
          ) : (
            <ul className="queue-shelves">
              {shelves.map((s) => (
                <ShelfRow key={s.collection.id} shelf={s} />
              ))}
            </ul>
          )}
        </section>

        <div className="queue-aside">
          {recent.length > 0 ? (
            <section className="queue-section" aria-labelledby="recent-heading">
              <div className="queue-section-head">
                <h2 id="recent-heading">Recently added</h2>
                <Link href="/articles">See all</Link>
              </div>
              <ul className="queue-recent">
                {recent.map((a) => (
                  <li key={a.id}>
                    <Link href={`/articles/${a.id}`} className="queue-recent-title">
                      {a.title || "Untitled bookmark"}
                    </Link>
                    <span className="queue-meta">
                      <span>{hostname(a.canonicalUrl || a.originalUrl)}</span>
                      {a.collection ? (
                        <Link
                          className="queue-collection"
                          href={`/articles?collection=${encodeURIComponent(a.collection.slug)}`}
                          style={hueStyle(a.collection)}
                        >
                          {a.collection.name}
                        </Link>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {topTags.length > 0 ? (
            <section className="queue-section" aria-labelledby="tags-heading">
              <div className="queue-section-head">
                <h2 id="tags-heading">Tags</h2>
              </div>
              <ul className="tag-cloud queue-tags">
                {topTags.map((t) => (
                  <li key={t.slug}>
                    <Link className="tag" href={`/articles?tag=${encodeURIComponent(t.slug)}`}>
                      <TagLogo name={t.name} className="tag-icon" />
                      {t.name}
                      <span className="tag-count">
                        {t.articles}
                        <span className="visually-hidden"> {t.articles === 1 ? "article" : "articles"}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {tags.length > topTags.length ? (
                <p className="queue-more">
                  <Link href="/articles">All {tags.length} tags in the library</Link>
                </p>
              ) : null}
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

async function QueueCount({ count }: { count: Promise<UnreadCount | null> }) {
  const c = await count;
  if (c === null) return null;
  return (
    <span className="queue-count">
      <span aria-hidden="true"> · </span>
      <span className="visually-hidden">, </span>
      {formatCount(c)}
    </span>
  );
}

// QueueItem is one unread article: its title, then where it is from, its
// collection and when it was saved.
function QueueItem({ article: a }: { article: Article }) {
  return (
    <li className="queue-item">
      <Link href={`/articles/${a.id}`} className="queue-title">
        {a.title || <span className="entry-untitled">Untitled bookmark</span>}
      </Link>
      <span className="queue-meta">
        <span className="queue-source">{hostname(a.canonicalUrl || a.originalUrl)}</span>
        {a.collection ? (
          <Link
            className="queue-collection"
            href={`/articles?collection=${encodeURIComponent(a.collection.slug)}`}
            style={hueStyle(a.collection)}
          >
            {a.collection.name}
          </Link>
        ) : null}
        <span>
          Saved <time dateTime={a.createdAt}>{formatDate(a.createdAt)}</time>
        </span>
      </span>
    </li>
  );
}

// ShelfRow is a collection as one ruled row: its name and count open it,
// and its latest articles stream in under it.
function ShelfRow({ shelf: { collection: c, latest } }: { shelf: CollectionShelf }) {
  return (
    <li className="queue-shelf" style={hueStyle(c)}>
      <Link className="queue-shelf-name" href={`/articles?collection=${encodeURIComponent(c.slug)}`}>
        <CollectionIcon name={c.name} className="queue-shelf-icon" />
        <span>{c.name}</span>
        <span className="queue-shelf-count">
          {c.articles}
          <span className="visually-hidden"> {c.articles === 1 ? "article" : "articles"}</span>
        </span>
      </Link>
      <Suspense fallback={null}>
        <ShelfLatest collection={c} latest={latest} />
      </Suspense>
    </li>
  );
}

async function ShelfLatest({ collection: c, latest }: { collection: Collection; latest: Promise<Article[] | null> }) {
  const articles = await latest;
  if (!articles || articles.length === 0) return null;
  return (
    <ul className="queue-shelf-latest" aria-label={`Latest in ${c.name}`}>
      {articles.map((a) => (
        <li key={a.id}>
          <Link href={`/articles/${a.id}`}>{a.title || "Untitled bookmark"}</Link>
        </li>
      ))}
    </ul>
  );
}
