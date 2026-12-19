Hook: My crash dashboard said three, while the people using the app said it kept closing on them. They were right, and it took me two months and one wrong theory to understand why.

On 5 October, with version 1.85.3 out, I had two very different stories in front of me. The people using Rooster were telling me the app was "constantly crashing", while my crash dashboard, the service that collects a report every time the app falls over, insisted there had been three crashes in total. I believed the dashboard, which turned out to be my first mistake, and to be fair to myself it wasn't the first time this particular bug had fooled me.

## August, and a fix that looked like a fix

The crash had actually shown up two months earlier, and back then it was anything but subtle, because the app was dying on somewhere between 40 and 90 percent of cold starts. A cold start is simply opening the app fresh, when it isn't already sitting in the phone's memory, so in practice you'd tap the icon, the screen would flash, and you'd find yourself staring at your home screen again.

To understand where it was dying, you need to know that the app keeps your messages in a small database on the phone. Since those messages are private, the database is encrypted with a library called SQLCipher, which is essentially the standard phone database with a lock built into it. The crash was happening deep inside that library, right at the moment it was pulling messages out to show them to you. On top of that, the database doesn't hand rows over one at a time. Instead it fills a fixed-size container, known as a cursor window, with as many rows as will fit, passes you the container and then refills it, and the crash kept happening while that container was being filled.

My theory was all about timing. The database was running in a mode called WAL, short for write-ahead logging, which lets one part of the app read while another part writes by keeping fresh changes in a side file until they're folded in. That's normally a good thing, but I convinced myself it was the culprit: a read was filling the container at the exact moment a write was changing the data underneath it, and the memory was getting scrambled as a result.

So I built three defences around that idea. First I switched WAL off, so that reads and writes had to take turns, and then I pushed every database query through a single worker thread so that two reads could never run side by side either. Finally, in case one enormous message was what set it off, I added a guard that ran at startup and trimmed any value in the database that had grown suspiciously large. When I tested the result, the improvement looked decisive, since only 6 cold starts out of 10 had survived before the change and now 15 out of 15 did, so I shipped it on 12 August and moved on.

Nine days later, though, I discovered that the startup guard was slowing down every single launch. It checked each text column in a table separately, and because the database is encrypted, every one of those checks meant decrypting the same data all over again. A table with fifteen text columns was being decrypted fifteen times whenever you opened the app. I rewrote it to look at every column in a single pass, without realising that I was now carefully optimising a workaround for a cause I had never actually found.

## October, when the numbers stopped adding up

By October the complaints were back, and yet the dashboard still showed almost nothing. When I finally understood why, the answer was simple and more than a little humbling.

My crash reporting worked by catching errors in the app's own code, meaning the Kotlin I write, which runs on top of Android's Java machinery, but this crash wasn't happening up there at all. It was happening a floor below, in SQLCipher's C code, the native layer that does the heavy lifting. When code down there touches memory it has no right to touch, the operating system ends the app instantly with a signal called SIGSEGV, a segmentation fault. There's no polite error message for a crash reporter to catch in that situation, because the app is simply gone, so the alarm I'd fitted upstairs never had a chance to go off.

In other words, the real crash count had never been on my dashboard; it was sitting in the phone's own crash log the whole time. You can read that log from a computer with `adb logcat -b crash`, adb being the tool that lets a computer talk to an Android phone over a cable. The trick is to search for "Fatal signal" rather than "FATAL EXCEPTION", since the second is what a crash in your own code looks like and the first is what a native one looks like. Once I was finally reading the right log, every backtrace, which is the trail of function calls leading up to a crash, pointed at exactly the same place. It was the code that copies a value into the cursor window while the database is filling it with a large set of results.

## As it turned out, the bug was never mine

That sent me to SQLCipher's own history, where I found that the version I was using, 4.7.0, had a known defect. Whenever the phone's memory was fragmented and a query returned a lot of data, resizing that container could corrupt memory, and the library's maintainers had already fixed it in version 4.7.2.

I wanted to see it with my own eyes before I believed it, so I went to the Calls tab, whose list of past calls runs exactly that kind of large query, and it crashed three times out of three. After upgrading to SQLCipher 4.19.1 I tried again and got zero out of three, and better still, both the encrypted message store and the identity store, where the encryption keys live, opened with nothing lost. That upgrade went out in version 1.85.4 the very same day.

Looking back, the part that stung most was rereading my own comments from August, which explained with total confidence that two threads were resizing containers at the same time. My own fix had already forced everything onto a single thread, and the crash had kept happening anyway, so the theory couldn't possibly have been right. Because of a misdiagnosis I had switched off a useful database mode and pushed every query into a queue, and the app had been slower for it ever since. Even two errors I'd filed away as impossible, a row whose first column seemed to vanish and a field that could never be empty suddenly coming back empty, turned out to be the same memory corruption surfacing in different places. The actual fix for all of it was a single line that changed a library's version number.

## What stayed, and what changed

That said, I didn't rip everything out. Every text field that can grow is still capped at 48 KB, partly because it's cheap insurance and partly because it doesn't hurt, even though a giant message was never the real cause.

What really changed was the way I listen. Android keeps a record of why an app's process ended, through something called ApplicationExitInfo, and it can tell apart a native crash, the app freezing (an ANR, short for "application not responding"), the system closing it to free up memory, and a failure during startup. I now report all four, so the next time something dies a floor below, it will show up on a dashboard instead of only in people's messages to me.

I also gave myself a rule for the future. Before I ship a new version of SQLCipher, I test the release build first, which is the shrunk and optimised copy that actually goes to the Play Store, on a spare emulator, a pretend phone running on my computer. That way, if a library update ever changes how data is signed, it wipes a throwaway test account rather than a full one.

Three crashes, the dashboard had said, and all along the people using the app had been the ones telling the truth.
