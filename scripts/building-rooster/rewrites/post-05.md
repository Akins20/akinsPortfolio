Title: Picking a stack I could run alone
Hook: Rooster uses native Kotlin, a Go binary, SQLite for chat and Postgres for social. The first bottlenecks were a file lock and unclosed transactions.

When one person builds, deploys and fixes a system alone, every extra part is another thing that can fail. My tool choices at the start came down to how few moving parts I had to look after myself.

## Native Kotlin on Android

On the phone I went native in Kotlin with Google's Jetpack Compose and Material 3. A chat app touches encryption, audio, background delivery and notifications. Native Android gives direct control over all of them, and Compose kept screen work fast for one developer.

I pinned the whole build toolchain to the versions already on my machine. That way a clean build would not break on an unexpected update. I also set the oldest supported version to Android 8 to reach older phones in my target markets.

That pin held until the end of July, when end-to-end encryption with Signal's library needed a newer Kotlin version. Upgrading Kotlin broke Room, Android's local database library, with the same code-generation error across compatible processor versions. On 31 July I upgraded the full set in one commit so it could be reviewed or undone on its own.

## Go, SQLite, Postgres and WebRTC

On the server I picked Go, Google's language that compiles into one small binary with no runtime to install. Deploying means copying one file to a cheap virtual server. The operating system's service manager keeps it running and restarts it after crashes.

The first server commit on 16 July used Go's standard library plus two packages: a database driver and WebSockets. WebSockets are open connections that let a server push new messages straight to phones. The server also sat between the app and Gemini so the API key never lived on any phone. Accounts lived in a plain JSON file, and messages went into SQLite, a database kept in one file next to the program. SQLite needs no separate server process, though only one writer can write at a time. I expected that limit to hit around a few hundred messages a second, and planned to move busy tables to Postgres only when load forced it.

When I built the public social backend on 13 August, I gave it its own service on Postgres for posts, follows and likes. Redis sat beside it for counters, caches and rate limits. The two services meet in one place: the social service asks the messenger which account owns a sign-in token.

Voice and video calls bypass my server through WebRTC, which links two phones directly. When firewalls block a direct link, a relay service forwards the audio and video instead.

## The two bottlenecks

Neither of the first two failures came from SQLite's write limit.

On 30 October I ran a load test with 3,000 simulated people online at once. Median message-send time climbed to 1,346 milliseconds. Every signed-in request updated a "last seen" timestamp and rewrote the multi-megabyte accounts JSON file while holding the write lock. Saving last-seen times in batches once a second brought the median down to 1.6 milliseconds in the same test.

On 6 November SQLite's single connection hung completely. Chat lists, sending and uploads all froze while the health check kept reporting healthy. Checking the code showed that 52 of 56 database transactions had no rollback path on error. An error mid-transaction held the connection open forever. Every transaction now rolls back on exit, and a watchdog checks the connection every 30 seconds and restarts the server if it stays stuck.

## Planning for iPhone

In December I began planning an iPhone version using Kotlin Multiplatform. It lets shared Kotlin code run on both Android and iPhone. Moving messenger modules into shared code one piece at a time avoids a rewrite and leaves the Go server binary unchanged.
