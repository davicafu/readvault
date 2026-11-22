import { ActionIcon } from "../../ActionIcon";

// CompactCollectionActions is the compact design's version of a collection
// row's buttons: the same three actions, each with its name written on it
// instead of shown only on hover. CollectionRow hands it its own handlers,
// so renaming, deleting texts and deleting ask and send exactly as before.
export function CompactCollectionActions({
  name,
  busy,
  onRename,
  onClearTexts,
  onDelete,
}: {
  name: string;
  busy: boolean;
  onRename: () => void;
  onClearTexts: () => void;
  onDelete: () => void;
}) {
  return (
    <span className="cv-collection-actions">
      <button className="cv-row-action" type="button" onClick={onRename} disabled={busy}>
        <ActionIcon name="rename" />
        Rename<span className="visually-hidden"> {name}</span>
      </button>
      <button className="cv-row-action" type="button" onClick={onClearTexts} disabled={busy}>
        <ActionIcon name="clearText" />
        Delete texts<span className="visually-hidden"> of {name}</span>
      </button>
      <button className="cv-row-action cv-row-action-danger" type="button" onClick={onDelete} disabled={busy}>
        <ActionIcon name="delete" />
        Delete<span className="visually-hidden"> {name}</span>
      </button>
    </span>
  );
}
