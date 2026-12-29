Title: Load testing a Go chat server from 200 to 5,000 users
Hook: A 2.3 MB accounts file was rewritten on every request. Saving it once a second cut the median send from 1,346 ms to 1.6 ms at 3,000 users.

Rooster's server had a hard limit of 200 connections. I had guessed that number when I rented a small, cheap server, and nobody had tested it. On 29 October I wanted to know if the server could hold between 500 and 5,000 people online, so I wrote a load tester.

## The load tester

It creates thousands of fake accounts. Each one opens a socket, the connection a phone keeps open so messages arrive at once. The accounts then send messages at a rate I set. The tool records how long each send takes, how long each message takes to reach the other side, and the server's memory and processor use.

It runs against a scratch copy of the server on a separate machine, never against the live one.

## 3,000 users, slow sends, idle processor

At 3,000 people online and about 98 messages a second, the processor had plenty of room left. Sending was still very slow, with a median of 1,346 milliseconds. The p95, the time that 95 percent of sends beat, was 6,343 milliseconds, and the p99 was 6,604. One message in twenty took more than six seconds.

## The cause: a full file write per request

Every time a signed-in phone asks the server for something, a function called TouchSession records when that person was last seen. The app uses this for "last seen a minute ago".

The account store was one file. To save any change, the code turned the entire store into text and wrote the file again. By then it held around 6,000 accounts and was 2.3 MB. The code also held a lock during the write, so no other request could use the store until it finished.

Each session was touched about once a minute. With 3,000 people, that meant dozens of 2.3 MB writes every second, one after another, and every message send waited in the same queue.

{{diagram}}

With a few hundred users there are only a few writes a second, which is why I had not noticed it.

## Saving once a second

Since the morning of 30 October, TouchSession has only marked the store as changed. A background job checks once a second and writes the file if something is marked. A second with one visitor and a second with a thousand both cost one write.

Accounts, sign-in tokens and passwords are still written to disk before the server answers. A test covers both cases. If the server is killed between two writes, up to a second of last-seen times is lost, and those are set again when people reconnect.

The same test then gave a median of 1.6 milliseconds and a p95 of 13. That made the typical send about 840 times faster, with no refused connections and no dropped messages.

I left a comment in the code about it. A future change that puts a full file write back on a path every request uses would bring the slowdown back, and small tests would not show it.

## The new limit

The cap of 200 is now a setting. It shipped together with the load tester, so the limit can be raised after a machine has been measured.

One person online costs about 60 to 85 KB of memory. On a single processor core, the same as the live server had, the test ran with 5,000 people and 334 messages a second. Across all runs, one process held 5,000 to 6,000 people at about 400 messages a second. Past that, the message database is the limit.
