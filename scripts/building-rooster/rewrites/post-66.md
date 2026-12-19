Hook: In August the app was dying on most cold starts, and every clue pointed at one giant row of data. I kept cutting rows down to size until a measurement told me the giant row didn't exist.

In August a release started dying on launch for real testers, not only on the emulator I use as a pretend phone on my computer. Sometimes the app opened and often it didn't, and the failure rate sat somewhere between 40 and 90 percent of cold starts. A cold start is simply opening the app fresh, when it isn't already sitting in the phone's memory, so for most people the first thing the new version did was flash and vanish.

## A crash with nothing to read

The crash on 12 August was also the unhelpful kind. Normally when an app falls over in its own code, meaning the Kotlin I write, you get a stack trace, which is a list of the functions that were running at the moment it broke, and that list usually tells you where to look. This one had nothing in Kotlin at all. It was a native crash, a SIGSEGV, which is what the operating system sends when low-level C code touches memory it has no right to touch, and it ends the app on the spot.

What I did have was the place it died. The app keeps your messages in an encrypted database on the phone, using a library called SQLCipher, version 4.7.1 at the time, which is essentially the standard phone database with a lock built in. When the database returns results it doesn't hand them over one row at a time. Instead it fills a fixed-size container, called a cursor window, with as many rows as fit, and the crash happened while that container was being filled, on the background thread that reads messages.

## Every sign said big row

So every clue I had pointed at a giant row. I could see the cursor window being resized up to 2 MB, which is about the limit of how far it will grow, and there was a nonsense log line about reading "row 26 in a window with 0 rows". It seemed obvious that something enormous had got into the database, perhaps an image stuffed into a text field, and that the container was choking on it.

I acted on that theory before I'd proved it, and the commit's own comments record how far I went. First I wrote a database migration, which is a one-off script that changes the stored data when the app updates, and it capped every field in the two message tables at 256 KB. The crash survived it. So I wrote a second migration that applied the same cap to every text column in every table, on the idea that the offending row must be living somewhere else. When that wasn't enough either, I decided 256 KB was too loose and dropped the cap to 48 KB. Because syncing with the server could bring an oversized value straight back, I made the trim run as a guard at every launch rather than once.

Then I did what I should have done at the start and measured. I asked the database for the true size in bytes of the largest value in every text column, using `MAX(length(CAST(col AS BLOB)))`, since a plain length check can stop early at a hidden zero byte and make a huge value look tiny. Nothing came back over 8 KB. There was no big row anywhere, and every one of those caps had been trimming data that was never the problem.

## Listening to every query

That left me with a crash and no theory, so I tried a different kind of looking. I attached a query callback, a small hook that writes every SQL statement to the log as the database runs it, so that I could see exactly what the app was asking for in the seconds before it died. Right before the resize, a plain `SELECT * FROM messages` fired, the most ordinary query in the whole app.

Seeing that changed the question from what was being read to when it was being read. The database was running in a mode called WAL, short for write-ahead logging, which keeps fresh changes in a side file so that one part of the app can read while another part writes. That's normally a good thing, and it's the reason the mode exists, but it also meant a read could be filling the cursor window at the very moment a write was changing the data underneath. My new theory was that this overlap was corrupting the container's memory, and WAL was the only setting that allowed the overlap at all.

So the fix, which went out the same day in commit 38ddeaa, was to take the overlap away. I switched the journal mode to TRUNCATE, an older mode in which reads and writes have to take turns, and I pinned all database queries to a single worker thread so that two reads could never run side by side either. The size guard and the two migrations stayed in as extra insurance, belt and braces against a giant value turning up one day. To be fair, the cost was real, since giving up WAL means the app waits more often under load. I decided that slower was better than a launch that crashed most of the time.

After the change I got 15 clean cold starts out of 15, where only 6 out of 10 had survived before. Nine days later I came back to the guard because it was slowing every launch. It checked each text column in a separate pass, and since the database is encrypted, each pass decrypted the same data all over again, so a table with fifteen text columns paid that cost fifteen times. I rewrote it to find the largest value across all of a table's columns in a single pass, and the cold start opened with full history and no crash.

## A note for my future self

I left a diagnosis note in the code for whoever met this crash next, which would almost certainly be me. It said that if the crash ever returned, it was a concurrency and WAL problem rather than a row-size problem, because the measurement had already ruled out the big row once.

Half of that note was right. The measurement really had cleared the big row, and I'm glad I wrote that down. The other half didn't hold up, because in October the same crash came back with WAL still switched off and every query still in single file. The real cause turned out to be a defect in that version of SQLCipher itself, which a one-line library upgrade fixed. That is a story of its own, but it started here, with a confident comment above the line that set the journal mode to TRUNCATE.
