Title: Two wrong explanations for a database crash
Hook: I blamed large rows, then WAL mode, for a crash on launch in August. Measurements ruled out the first. The cause was a SQLCipher bug.

In August a Rooster release crashed on launch for testers, on 40 to 90 percent of cold starts. A cold start is one where the app is not already in memory.

When I started looking for the cause on 12 August, there was no Kotlin stack trace. It was a SIGSEGV, which means that native code touched memory it does not own. It happened in SQLCipher 4.7.1, the library that encrypts the message database, while it filled a cursor window. That is the fixed-size block in which the database hands over rows.

## First theory: a very large row

The log showed the window being resized up to 2 MB, close to its limit, and a line about reading "row 26 in a window with 0 rows". I assumed that something very large was in the database, such as an image in a text field.

I changed the database before I had checked this. A migration limited every field in the two message tables to 256 KB. The app still crashed. A second migration did the same for every text column in every table. Then I lowered the limit to 48 KB and ran the trim at every launch, because a sync could bring a large value back.

After that I measured the largest value in every text column with `MAX(length(CAST(col AS BLOB)))`. The cast is needed because a plain length check stops at a hidden zero byte. The largest value was under 8 KB.

## Second theory: reading during a write

I attached a query callback, which logs each SQL statement as it runs. Right before the window was resized there was a plain `SELECT * FROM messages`.

The database ran in WAL mode, short for write-ahead logging, where one part of the app can read while another writes. I thought that a write had changed data while the window was being filled.

In commit 38ddeaa, the same day, I switched the journal mode to TRUNCATE, so reads and writes take turns, and moved all queries to one thread. The size limits stayed in. After that 15 of 15 cold starts worked, up from 6 of 10, although the app waits more often under load.

Nine days later I found that the trim slowed down every launch. It checked each text column in its own pass, and each pass decrypted the table again, up to fifteen times. It now checks all columns in one pass.

## The note in the code

I left a comment for the next time: if this crash returns, look at concurrency and WAL, because row size has been ruled out.

The part about row size was correct. In October the crash came back with WAL off and all queries on one thread. The cause was a defect in SQLCipher 4.7.1, and upgrading the library fixed it.
