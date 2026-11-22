import { ActionIcon } from "../../ActionIcon";

// RowActions is the compact design's pair of labeled buttons on a list
// entry: Mark read (or Mark unread) and Delete. SwipeActions hands it its
// own handlers, so a click sends exactly the request a swipe sends, with the
// same refresh and, like the swipe, no confirmation before deleting. On a
// touch screen, where the entry swipes, the stylesheet hides them.
export function RowActions({
  name,
  readAt,
  busy,
  onToggleRead,
  onDelete,
}: {
  name: string;
  readAt: string | null;
  busy: "delete" | "read" | null;
  onToggleRead: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="cv-row-actions">
      <button
        type="button"
        className="cv-row-action"
        disabled={busy !== null}
        onClick={onToggleRead}
        aria-label={`${readAt ? "Mark as unread" : "Mark as read"}: “${name}”`}
      >
        <ActionIcon name={readAt ? "unread" : "read"} />
        {busy === "read" ? "Saving…" : readAt ? "Mark unread" : "Mark read"}
      </button>
      <button
        type="button"
        className="cv-row-action cv-row-action-danger"
        disabled={busy !== null}
        onClick={onDelete}
        aria-label={`Delete “${name}”`}
      >
        <ActionIcon name="delete" />
        {busy === "delete" ? "Deleting…" : "Delete"}
      </button>
    </div>
  );
}
