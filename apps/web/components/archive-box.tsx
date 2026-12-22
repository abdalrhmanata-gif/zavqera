import { LocalizedText } from "./localized-text";
import { PendingSubmitButton } from "./pending-submit-button";
import { archiveMission } from "../app/app/missions/[id]/archive-actions";

/** Put a checklist away without deleting it, or bring it back. */
export function ArchiveBox({ missionId, archived, failed }: { missionId: string; archived: boolean; failed: boolean }) {
  return <form id="archive" className="own-template-box no-print" action={archiveMission}>
    <input type="hidden" name="missionId" value={missionId} />
    <input type="hidden" name="archived" value={archived ? "false" : "true"} />
    {failed && <p className="field-error" role="alert"><LocalizedText en="That did not work just now. Please try again." /></p>}
    <p>{archived
      ? <LocalizedText en="This checklist is archived. Its steps, dates and proof are all kept." />
      : <LocalizedText en="Finished with it for now? Archive it: it leaves your workspace and your calendar, and nothing is deleted." />}</p>
    <PendingSubmitButton className="button button-quiet button-small" label={archived ? "Restore this checklist" : "Archive this checklist"} pendingLabel="Saving…" />
  </form>;
}
