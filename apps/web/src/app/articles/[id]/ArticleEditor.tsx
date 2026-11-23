"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ChangeEvent, type FormEvent, type KeyboardEvent } from "react";

import Link from "next/link";

import { ApiError, readJSON, type Article, type Collection, type FieldProblem, type Suggestions } from "@/lib/api";

import { ActionIcon } from "../../ActionIcon";
import { TagLogo } from "../../TagLogo";

type Props = {
  id: string;
  title: string;
  tags: string[];
  collectionId: string | null;
  // null when the list could not be loaded.
  collections: Collection[] | null;
  // null when there are none to offer or they could not be loaded.
  suggestions: Suggestions | null;
  // The names of the library's tags, offered while typing; empty when they
  // could not be loaded.
  knownTags: string[];
  // Folded away once the article has its text; the person opens it to edit.
  folded: boolean;
};

export function ArticleEditor({
  id,
  title: initialTitle,
  tags: initialTags,
  collectionId: initialCollection,
  collections,
  suggestions,
  knownTags,
  folded,
}: Props) {
  const [open, setOpen] = useState(!folded);
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [tags, setTags] = useState(initialTags);
  const [collectionId, setCollectionId] = useState(initialCollection);
  const [draft, setDraft] = useState("");
  const [problems, setProblems] = useState<FieldProblem[]>([]);
  const [failure, setFailure] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, startSaving] = useTransition();
  const [deleting, setDeleting] = useState(false);

  // The library's tags this article does not have yet.
  const offeredTags = knownTags.filter((k) => !tags.some((t) => t.toLowerCase() === k.toLowerCase()));

  const problemFor = (field: string) => problems.find((p) => p.field === field)?.message;

  const addTag = (raw: string) => {
    const typed = raw.trim().replace(/\s+/g, " ");
    // A tag the library already has keeps its own spelling.
    const name = knownTags.find((k) => k.toLowerCase() === typed.toLowerCase()) ?? typed;
    if (name && !tags.some((t) => t.toLowerCase() === name.toLowerCase())) {
      setTags([...tags, name]);
    }
    setDraft("");
  };
  const addDraft = () => addTag(draft);

  // Picking one of the offered tags adds it at once. The browser fills the
  // field with an event that is not typing (no InputEvent, or a replacement).
  const onTagChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const native = e.nativeEvent;
    const picked = !(native instanceof InputEvent) || native.inputType === "insertReplacementText";
    if (picked && offeredTags.some((k) => k === value)) {
      addTag(value);
    } else {
      setDraft(value);
    }
  };

  const onTagKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addDraft();
    } else if (e.key === "Backspace" && draft === "" && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const pending = draft.trim() ? [...tags, draft.trim()] : tags;
    setDraft("");
    setTags(pending);
    setProblems([]);
    setFailure(null);
    setSaved(false);
    startSaving(async () => {
      try {
        const res = await fetch(`/api/articles/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          // Without the list the picker cannot change the collection, so
          // the edit leaves it as it is.
          body: JSON.stringify(collections ? { title, tags: pending, collectionId } : { title, tags: pending }),
        });
        const updated = await readJSON<Article>(res);
        setTitle(updated.title);
        setTags(updated.tags.map((t) => t.name));
        setCollectionId(updated.collection?.id ?? null);
        setSaved(true);
        router.refresh();
      } catch (err) {
        if (err instanceof ApiError && err.code === "validation_failed") {
          setProblems(err.fieldProblems);
        } else if (err instanceof ApiError && err.status === 404) {
          setFailure("This article no longer exists.");
        } else {
          setFailure("The changes could not be saved. Try again in a moment.");
        }
      }
    });
  };

  // Deleting is for good: the article goes with its tags and saved text.
  // Afterwards the page goes back to the article's collection.
  const remove = async () => {
    if (!window.confirm(`Delete “${title || "Untitled bookmark"}”? Its tags and saved text go with it. This cannot be undone.`)) return;
    setDeleting(true);
    setFailure(null);
    try {
      const res = await fetch(`/api/articles/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok && res.status !== 404) await readJSON(res);
      const slug = collections?.find((c) => c.id === initialCollection)?.slug;
      router.push(slug ? `/articles?collection=${encodeURIComponent(slug)}` : "/");
      router.refresh();
    } catch {
      setFailure("The article could not be deleted. Try again in a moment.");
      setDeleting(false);
    }
  };

  // A suggestion is offered until it is in the form; nothing is saved
  // until the person saves.
  const suggestedTags = (suggestions?.tags ?? []).filter(
    (s) => !tags.some((t) => t.toLowerCase() === s.name.toLowerCase()),
  );
  const suggestedCollection =
    collections && suggestions?.collection && suggestions.collection.id !== collectionId
      ? collections.find((c) => c.id === suggestions.collection?.id)
      : undefined;

  const titleError = problemFor("title");
  const tagsError = problemFor("tags");
  const collectionError = problemFor("collectionId");

  return (
    <details className="editor-panel" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <h2>Edit title, tags and collection</h2>
        {!open && suggestedTags.length + (suggestedCollection ? 1 : 0) > 0 ? (
          <span className="editor-hint">
            {suggestedTags.length + (suggestedCollection ? 1 : 0)} suggested
          </span>
        ) : null}
      </summary>
      <form className="editor" onSubmit={save} noValidate>
        <div className="field">
          <label className="field-label" htmlFor="title">
            Title
          </label>
          <input
            id="title"
            className="input"
            value={title}
            maxLength={500}
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={titleError ? true : undefined}
            aria-describedby={titleError ? "title-error" : undefined}
          />
          {titleError ? (
            <p id="title-error" className="field-error">
              {titleError}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="tag-draft">
            Tags
          </label>
          <div className="tag-input">
            {tags.map((t) => (
              <span key={t.toLowerCase()} className="tag">
                <TagLogo name={t} className="tag-icon" />
                {t}
                <button type="button" onClick={() => setTags(tags.filter((x) => x !== t))} aria-label={`Remove tag ${t}`}>
                  ×
                </button>
              </span>
            ))}
            <input
              id="tag-draft"
              value={draft}
              maxLength={64}
              onChange={onTagChange}
              onKeyDown={onTagKey}
              onBlur={addDraft}
              list={offeredTags.length > 0 ? "known-tags" : undefined}
              autoComplete="off"
              aria-describedby="tag-help"
            />
            {offeredTags.length > 0 ? (
              <datalist id="known-tags">
                {offeredTags.map((k) => (
                  <option key={k.toLowerCase()} value={k} />
                ))}
              </datalist>
            ) : null}
          </div>
          <p id="tag-help" className="fine-print">
            Press Enter or type a comma to add a tag. While you type, the tags you already have are offered.
          </p>
          {suggestedTags.length > 0 ? (
            <div className="suggestions">
              <span className="fine-print">Suggested:</span>
              <span className="suggestion-list">
                {suggestedTags.map((s) => (
                  <button
                    key={s.slug}
                    type="button"
                    className="suggestion"
                    onClick={() => setTags([...tags, s.name])}
                    aria-label={`Add suggested tag ${s.name}`}
                  >
                    + {s.name}
                  </button>
                ))}
              </span>
            </div>
          ) : null}
          {tagsError ? <p className="field-error">{tagsError}</p> : null}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="collection">
            Collection
          </label>
          {collections ? (
            <select
              id="collection"
              className="select"
              value={collectionId ?? ""}
              onChange={(e) => setCollectionId(e.target.value || null)}
              aria-describedby="collection-help"
            >
              <option value="">No collection</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          ) : (
            <p className="field-error">The collections could not be loaded. Reload the page to change the collection.</p>
          )}
          {suggestedCollection ? (
            <div className="suggestions">
              <span className="fine-print">Suggested:</span>
              <button
                type="button"
                className="suggestion"
                onClick={() => setCollectionId(suggestedCollection.id)}
                aria-label={`Use suggested collection ${suggestedCollection.name}`}
              >
                {suggestedCollection.name}
              </button>
            </div>
          ) : null}
          <p id="collection-help" className="fine-print">
            An article is in one collection at most. <Link href="/collections">Manage collections</Link>
          </p>
          {collectionError ? <p className="field-error">{collectionError}</p> : null}
        </div>

        <div className="actions">
          <button className="button button-with-icon" type="submit" disabled={saving}>
            <ActionIcon name="save" />
            {saving ? "Saving…" : "Save changes"}
          </button>
          <button className="button button-danger button-with-icon actions-end" type="button" onClick={remove} disabled={deleting || saving}>
            <ActionIcon name="delete" />
            {deleting ? "Deleting…" : "Delete article"}
          </button>
        </div>
        {/* Under the buttons, so it never pushes them aside. */}
        <p className="actions-status" role="status" aria-live="polite">
          {saved ? <span className="saved">Changes saved</span> : null}
        </p>
        {failure ? (
          <p className="field-error" role="alert">
            {failure}
          </p>
        ) : null}
      </form>
    </details>
  );
}
