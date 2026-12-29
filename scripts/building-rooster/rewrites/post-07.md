Title: Fixing a SQLCipher crash hidden from crash reports
Hook: Rooster crashed on opening while my dashboard showed three crashes. The cause was a bug in SQLCipher 4.7.1, and upgrading the library fixed it.

In August Rooster began crashing on 40 to 90 percent of cold starts, launches where the app is not already in memory. In October people still told me it was "constantly crashing", although my dashboard had counted three crashes in total.

The app keeps its messages in SQLite, encrypted with SQLCipher. The database hands rows over in a fixed-size block of memory called a cursor window, which it fills again and again until the query is done. The app crashed while that block was being filled.

## The August fix

I thought two threads were using the block at the same time. The database ran in WAL mode, write-ahead logging that lets one part of the app read while another writes. I assumed a write was changing data under a read.

I switched WAL off so reads and writes took turns, and moved every query to one worker thread. I also added a guard at startup that trimmed any very large value. In my tests the number of cold starts that survived went from 6 out of 10 to 15 out of 15, and I shipped it on 12 August.

Nine days later I found that the guard slowed down every launch. It checked each text column on its own and decrypted the table again each time, so a table with fifteen text columns was decrypted fifteen times. I rewrote it to check all columns in one pass.

## Why the dashboard showed three

My crash reporter catches errors in Kotlin, and this crash was in SQLCipher's C code. When native code touches memory it does not own, Android ends the process with a signal called SIGSEGV before any Kotlin handler can run.

The phone keeps its own log of these crashes, which you can read with `adb logcat -b crash`. Search it for "Fatal signal", because "FATAL EXCEPTION" only finds crashes in Kotlin and Java code. Every backtrace in that log pointed to the code that copies a value into the cursor window during a large query.

## The cause

SQLCipher 4.7.1 has a known defect: if memory is fragmented and a query returns a lot of data, resizing the window can corrupt memory. The maintainers fixed it in 4.7.2.

The Calls tab runs a query of that size. It crashed all three times I opened it on 4.7.1, then stayed open on all three tries after I upgraded to 4.19.1. The message store and the identity store, which holds the encryption keys, both opened with nothing lost. The upgrade went out the same day, 5 October, in version 1.85.4.

My theory from August could not have been right, since the crash continued after all queries were on one thread. The app had been slower since then for no reason. Two other errors came from the same memory corruption: a row whose first column was missing, and a required field that came back empty.

## What I kept and what I added

Text fields that can grow are still capped at 48 KB, because it costs almost nothing.

The app now also reads ApplicationExitInfo, Android's record of why a process ended. It reports native crashes, freezes known as ANRs, kills to free memory, and failures during startup.

Before I ship a new SQLCipher version, I run the release build on a spare emulator with a test account. A library update can change how data is signed, and a mistake there would wipe local data.
