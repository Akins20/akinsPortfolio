Title: Deleting organisations that have no owner left
Hook: Rooster now deletes an ownerless organisation 30 days after the server first notices it. Seven old test workspaces are due on 13 January 2027.

When an organisation's owner deleted their account and nobody could take over, the organisation stayed on the server for good. The clean-up for this went live on 14 December.

I had known about seven such cases since 27 October. On 23 October I had removed accounts that had been inactive since before September. Four days later, the first deploy of organisations reported seven workspaces with no owner and no members. That day I also changed account deletion, so that the organisation passes to its longest-serving admin, or else to its longest-serving member. For these seven there was nobody.

## When the 30 days start

The server already had a pass called `reconcileOwners` that finds a new owner if the old one is gone. It now also stores the time when it first sees an organisation without one, in a new column, `ownerless_since`, added by migration 90. A second pass runs with the ten-minute sweep and deletes the organisation 30 days after that time.

I could have counted from the day the owner left. For these seven, that was weeks ago, and they would have been deleted right after the deploy. Counting from the first sighting gives each a full 30 days. They are due around 13 January 2027.

## Checks before deleting

The search for a new owner used to stop at the first candidate, even if that account was deleted. It now continues to the next one, and guests cannot inherit. If any member is under a legal hold, the organisation is not deleted. Right before deleting, the server checks again that there is no owner, and clears the mark if one has appeared.

## How it deletes

Messages go in batches of 500, each in a short transaction with a pause after it. The server has one database connection, and a single large transaction would block everyone's messages.

Teams, drive, pages, tasks, invites and the audit log follow in one final transaction. The organisation's own record goes last. If the process stops halfway, the organisation is still due and the next sweep continues.

Abuse reports are kept. A group that was moved into the organisation keeps the note of where it went. Export files and unused stored files are removed after the commit. Phones that are still connected are told that the workspace was removed.

## Boards left behind

Each AI session has a board, a shared space that belongs to it. Deleting a session did not delete its board, so boards were left over after every deleted organisation and account. A deleted session now takes its board with it.

## The seven

I ran the migration on a copy of the live database first. It went from version 89 to 90, all checks passed, and it listed the same seven.

They are test workspaces from July and August. Together they have 23 channels, 21 messages and 2 dead invites, with no active members, files, tasks or pages. I could have deleted them by hand. I left them to the schedule, because then nothing is deleted at the moment the new code goes live. Nobody is notified, because nobody is left in them.
