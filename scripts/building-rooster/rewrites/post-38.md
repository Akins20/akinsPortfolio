Hook: I wanted one honest number, which was how many people a single cheap server can hold before it gives way, and what giving way actually looks like. So I kept turning up the pretend crowd until something broke, and the thing that broke wasn't the one I was watching.

The question had come up on 29 October, when I was weighing whether the server could carry somewhere between 500 and 5,000 people online at once and whether a slightly bigger rented machine would be worth it. The first round of load testing, which means firing a crowd of fake users at a scratch copy of the server and timing everything, had already found one embarrassing bottleneck, where every request waited behind a single file being rewritten. Once that was fixed, on the morning of 30 October, I stopped estimating and kept pushing the same test harder to see where the real ceiling was.

## Fifteen thousand, and the test gave up first

The biggest run held 15,000 sockets open at once. A socket is the always-open line each phone keeps to the server so that messages arrive the instant they're sent, so 15,000 sockets means 15,000 people with the app open. Between them they sent 250 messages a second, the median send took 1.6 milliseconds, the median being the middle result with half faster and half slower, and the server used 1,159 MB of memory, with nothing refused and nothing dropped.

The funny part is that I never reached the number I was aiming for, and the server wasn't the reason. The test was running from a Windows computer, and every fake user needs its own outbound port, a numbered slot the computer uses for each conversation it starts, and Windows only hands out 16,384 of them. So the machine pretending to be the crowd ran out of slots long before the server ran out of anything.

That run gave me the cleanest picture I've ever had of what a person online costs. Memory grew in a perfectly straight line at about 73 KB per socket, so 5,000 people comes to roughly 400 MB and 15,000 to roughly 1.2 GB. A straight line like that is a gift, because it means I can work out what a machine will hold with simple multiplication instead of guesswork.

## One writer at a time

The real ceiling turned out to be something else entirely. The messenger stores everything in SQLite, a database that lives in a single file, and SQLite lets only one piece of work write to that file at a time while everyone else waits their turn. Every message sent is a write, so the number that matters isn't how many people are connected but how many messages a second they send between them.

So I ran a second set of tests at a steady 5,000 people and turned up the message rate instead. At 416 messages a second, the median send was still 1.9 milliseconds and everything felt instant. At 546, the median jumped to 4,262 milliseconds, more than four seconds, and the slowest one in a hundred took over nine seconds. In plain terms the server stayed healthy to about 420 messages a second and was saturated by around 550.

Translating that into people depends on how chatty they are. If everyone online sends two messages a minute, about 12,000 people fit under that ceiling, and if they send six a minute, about 4,000 do. That gave me an order in which things will break as the app grows. Messages a second comes first, and the fix for it is moving messages to Postgres, a database built to accept many writers at once. Memory comes second, at 73 KB a person, which only bites on a small machine. Raw traffic comes third, meaning the photos and videos people share, which at thousands of users will probably arrive before either of the others.

## The worst way to fail

What worried me most wasn't the number but the shape of the failure. Past the ceiling, the server refuses nothing. It keeps accepting every message, it keeps every socket open and it reports no errors, but each send just waits longer than the last, until a message takes four, six, nine seconds to go through.

That's the hardest kind of failure to spot from the outside, because there's nothing to catch. No error appears in a log, no connection is turned away, and no alarm goes off, so the only symptom is that the app feels slow, and slow is easy to mistake for a bad signal. It's also the shape of the database freeze I'd hit a week later, on 6 November, when my health check, a tiny "are you alive?" address, said all was well while almost nothing could be sent.

> Past the ceiling, the server refuses nothing.

Even so, I was careful to write down where these figures could mislead me, since a load test is only as honest as its setup. The machine I tested on had a much faster disk than the real server, and because every message is a write to disk, the real server will start to slow down below 420 messages a second. There was no encryption layer and no reverse proxy, the gatekeeper program that normally sits in front of the server, so neither of their costs was counted. There was no real network either, which meant no delays, no lost packets and no phones dropping in and out of signal.

The test only exercised messaging, so photo and video uploads weren't part of it, and none of the other services that share the live server were running. The note I left myself was plain about what to do with all that. Before trusting any figure near the limit, run the same test on the real machine.

## Watching the right number

The practical outcome was that I stopped thinking about capacity in terms of people. The old cap had been a count of sockets, but sockets were never the thing in danger, so when I built the Capacity screen in my operations dashboard two weeks later, on 13 November, I pointed it at the database instead. It measures how long each write waits for its turn on that one connection, which climbs as messages a second approach the ceiling, and it flags anything over 50 milliseconds. My notes say to start planning the move to Postgres when that wait first crosses 20 milliseconds at busy times, because it's a project, not an afternoon.

The number of people online still shows on the dashboard. It just isn't the one I look at first anymore.
