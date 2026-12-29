Title: A Kotlin init block that crashed the app on launch
Hook: An init block read a property declared further down, so it was still null. The compiler and tests missed it, and only opening the app caught it.

On 20 November at 8:42 I pushed a feature to Rooster, and after that the app closed as soon as it was opened. The fix went in nine minutes later, at 8:51, with the commit title "the app opens again".

The feature let you add someone's status to your own, with a line such as "From Ada". It was behind a server switch that was off, so no user could see it. The server part had been live since 8:29. The crash was in the app and came before any switch was read.

## The cause

`StatusViewModel` holds the data for the Status screen and is created when the app starts. Code that runs during its creation runs on every launch.

A reshared status can name an author you do not know. I added a coroutine, a lightweight background task, that watches the statuses grouped by author and looks up unknown names. I put it into an existing `init {}` block near the top of the file.

The data stream it watches, a Kotlin Flow called `_byAuthor`, was declared further down. Kotlin initialises properties and runs init blocks from top to bottom. When the block ran, `_byAuthor` was still null, and the app stopped with a NullPointerException.

## Why it was not caught

Kotlin's compiler did not report it, and my unit tests do not create ViewModels. The only way to see it was to install the app and open it, and I had pushed before doing that.

## The fix

I moved the coroutine into its own init block directly below `_byAuthor`. A comment with the date explains why there are two blocks, so that nobody merges them.

## What I do now

When I add code to an init block, I check that every property it uses is declared above it. If one is not, the code gets its own block under that property.

I install and open the app before each push. In October a different fault, a compiler problem, had crashed every chat on opening, and that also passed the build and the tests. The check takes extra time, because I have one slow emulator.
