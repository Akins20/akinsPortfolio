Hook: My crash dashboard said three. The people using Rooster said it kept closing on them. They were right, and it took me two months and one wrong theory to see why.

On 5 October, with version 1.85.3 out, I had two stories in front of me. The people using Rooster were telling me the app was "constantly crashing." My crash dashboard, the service that collects a report every time the app falls over, said there had been three crashes. Three, across everyone.

I believed the dashboard. That was my first mistake, and it wasn't the first time this particular bug had fooled me.

## August, and a fix that looked like a fix

The crash had shown up two months earlier, and back then it wasn't subtle. Rooster was dying on somewhere between 40 and 90 percent of cold starts. A cold start is opening the app fresh, when it isn't already sitting in the phone's memory. You tap the icon, the screen flashes, and you're looking at your home screen again.

Rooster keeps your messages in a small database on the phone. Because those messages are private, the database is encrypted with a library called SQLCipher, which is the standard phone database with a lock built into it. The crash was happening deep inside that library, at the moment it was pulling messages out to show them to you.

It helps to know one thing about how that database hands data over. It doesn't pass rows across one at a time. It fills a fixed-size container, called a cursor window, with as many rows as will fit, hands you the container, and refills it. The crash happened while that container was being filled.

My theory was about timing. The database was running in a mode called WAL, short for write-ahead logging. WAL lets one part of the app read while another part writes, by keeping fresh changes in a side file until they're folded in. Normally that's a good thing. I decided it was the culprit: a read was filling the container at the exact moment a write was changing the data underneath it, and the memory got scrambled.

So I built three defences. I switched WAL off, so reads and writes had to take turns. I pushed every database query through a single worker thread, so two reads could never run side by side. And I added a guard that ran at startup and trimmed any value in the database that had grown suspiciously large, in case one enormous message was setting it off.

Then I tested it. Before the change, 6 cold starts out of 10 survived. After it, 15 out of 15. I shipped it on 12 August.

Nine days later I found that the startup guard was slowing down every single launch. It checked each text column in a table separately, and because the database is encrypted, every check meant decrypting the same data again. A table with fifteen text columns got decrypted fifteen times each time you opened the app. I rewrote it to look at all the columns in one pass. Which meant I was now carefully optimising a workaround for a cause I hadn't actually found.

## October, when the numbers stopped adding up

By October the complaints were back, and the dashboard still said almost nothing. When I finally understood why, it was simple and a bit humbling.

My crash reporting worked by catching errors in the app's own code, the Kotlin I write, which runs on top of Android's Java machinery. This crash didn't happen up there. It happened a floor below, in SQLCipher's C code, the native layer that does the heavy lifting. When code down there touches memory it has no right to touch, the operating system ends the app instantly with a signal called SIGSEGV, a segmentation fault. There's no polite error for my reporter to catch. The app is simply gone, and the alarm I'd fitted upstairs never goes off.

So the real crash count was never on my dashboard. It was in the phone's own crash log, which you can read from a computer with `adb logcat -b crash`. (adb is the tool that lets a computer talk to an Android phone over a cable.) The thing to search for is "Fatal signal", not "FATAL EXCEPTION". The second is what a crash in my own code looks like. The first is what a native death looks like.

Once I was reading the right log, every backtrace, the trail of function calls leading up to the crash, pointed at the same place: the code that copies a value into the cursor window while the database is filling it with a large set of results.

## The bug was never mine

So I went and read SQLCipher's history. The version I was on, 4.7.0, had a known defect: when the phone's memory was fragmented and a query returned a lot of data, resizing that container could corrupt memory. The library's own maintainers had already fixed it, in version 4.7.2.

I wanted to see it before I believed it. On the Calls tab, whose list of past calls runs exactly that kind of large query, it crashed three times out of three. I upgraded to SQLCipher 4.19.1 and tried again: zero out of three. The encrypted message store and the identity store, where the encryption keys live, both opened with nothing lost. That upgrade went out in version 1.85.4, the same day.

The part that stung was rereading my own comments from August. They explained, with total confidence, that two threads were resizing containers at the same time. But my own fix had forced everything onto a single thread, and the crash had kept happening anyway. The theory couldn't have been right. I had switched off a useful database mode and pushed every query into a queue because of a misdiagnosis, and the app had been slower for it ever since. Even two errors I'd filed away as impossible, a row whose first column seemed to vanish and a field that could never be empty coming back empty, turned out to be the same memory corruption showing up in different places.

The real fix was one line: a new version number for a library.

## What stayed, and what changed

I didn't rip everything out. Every text field that can grow is still capped at 48 KB. It's cheap insurance, even though a giant message was never the cause.

What changed was how I listen. Android keeps a record of why an app's process ended, through something called ApplicationExitInfo. It can tell the difference between a native crash, the app freezing (an ANR, short for "application not responding"), the system closing it to free up memory, and a failure while starting up. I report all four now. The next time something dies a floor below, it'll show up on a dashboard instead of only in people's messages to me.

I also gave myself a rule. Before shipping a new version of SQLCipher, I test the release build first, the shrunk and optimised copy that actually goes to the Play Store, on a spare emulator, a pretend phone running on my computer. If a library update changes how data is signed, I'd rather it wipe a throwaway test account than a full one.

Three crashes, the dashboard said. The people using the app had been right the whole time.
