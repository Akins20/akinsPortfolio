Hook: My chat server turned away anyone past the 200th connection, and that limit was a number I had simply typed into the code. When I finally measured the real ceiling, it had nothing to do with the things I'd been worried about.

On 29 October I asked myself a question I should have asked much earlier, which was whether the server behind the app could carry somewhere between 500 and 5,000 people online at once. The honest answer was that I had no idea. There was a hard cap of 200 connections written into the code, and the only reason it said 200 was that I had guessed at what the small, cheap server I was renting could survive. Nobody had ever tested it, least of all me.

## A pretend crowd on a spare machine

So I built a load tester, which is a tool that pretends to be a crowd. It creates thousands of fake accounts and has each one open a socket, which is the always-open line a phone keeps to the server so that messages can arrive the instant they're sent. Then it has them all send messages at a rate I choose. For every message it records how long the send took and how long it took to land on the other person's phone, while it watches the server's memory and processor at the same time. It never touches the live server, since the last thing I wanted was to test my limits by knocking real people offline, so it points at a scratch copy running on a separate machine instead.

I expected the first thing to give way to be the processor, or perhaps the sheer number of open sockets, because those are the things everyone warns you about. Neither of them came close. At 3,000 people online, sending about 98 messages a second between them, the processor was nowhere near busy, and yet sending a message had become painfully slow.

To read the numbers that came back you need two ideas. The median is the middle result, so half of all sends were faster and half were slower, and the p95 is the point that 95 percent of sends beat, which tells you what the unlucky few experienced. My median send took 1,346 milliseconds, well over a second for a message that should feel instant, while the p95 was 6,343 milliseconds and the p99 was 6,604. In other words, one message in twenty took more than six seconds to go through, on a server that, by every gauge I had, was barely working.

## One stamp, rewritten on every request

Something invisible was making everyone wait, and when I went looking, I found it in the place that keeps track of accounts. Every time a signed-in phone asks the server for anything, a small function called TouchSession runs to note when that person was last seen, which is what lets the app show "last seen a minute ago". That sounds harmless, and with a handful of accounts it was.

The trouble was how it saved that note. The account store lived in a single file, and the only way the code knew how to save a change was to turn the entire store into text and write the whole file out again, even when only one timestamp had changed. By then the file had grown to 2.3 MB, with around 6,000 accounts in it. Worse, the rewrite happened while the code held a lock, which is a rule that only one piece of work may change the store at a time, so everyone else waits their turn, a bit like a single key to a shared bathroom.

Put those together and the picture was ugly. Each person's session was touched about once a minute, so at 3,000 people the server was rewriting a 2.3 MB file dozens of times a second, one after another. Every other request, including every message send, was queued behind whoever held the key.

{{diagram}}

That was the real ceiling on the whole server, and it had been sitting there long before the processor, the memory or the message database came anywhere near their own limits. I hadn't noticed because, with a few hundred people, a few rewrites a second is too small to feel.

## Letting the clock wait a second

The fix, which went in on the morning of 30 October, was to take whole-file rewrites off the path that every request walks through. The last-seen time was the only thing changing on every single request, so I stopped saving it straight away. Now TouchSession just marks the store as changed, and a small background job checks once a second and, if anything has been marked, writes the file once. However many people were seen in that second, it costs one write instead of dozens.

I was careful about what got this treatment, because some things should never wait. Accounts, sign-in tokens and passwords are still written to disk before the server says yes, since losing any of those in a crash would be a real problem, and a test checks both halves so the line can't quietly drift. The last-seen stamp is different, because it's cosmetic and gets recomputed the moment anyone reconnects, so the price I accepted is that if the server is killed between writes, it can lose up to a second of last-seen times.

Then I ran exactly the same test again. The median send dropped from 1,346 milliseconds to 1.6, and the p95 dropped from 6,343 to 13, with nothing refused and nothing dropped. That's roughly an 840-fold improvement in the typical case, and it came from writing a file less often rather than from anything clever.

I also left myself a blunt warning, because the shape of this bug is easy to repeat. If any future change puts a full-file write back on a path that every request walks, the whole slowdown comes straight back, and it won't show up until the crowd is large enough to make it hurt.

## The number I had typed in

With the lock out of the way, the old cap of 200 looked faintly ridiculous. It had been a sensible guard for the small server I started on, but it was still a guess, so I turned it into a proper setting that can be raised once a machine has been measured. That change went out alongside the load tester itself, so that nobody, including me, raises the limit without first finding out what a socket really costs.

The answer was about 60 to 85 KB of memory per person online, and on a single processor core, which is what the live server has, the test carried 5,000 people and 334 messages a second without breaking a sweat. Across the runs, one process held 5,000 to 6,000 people online at about 400 messages a second, and the only thing that finally made it struggle was the message database, which is a different story for another day.

Everyone warns you about processors and sockets, but what had actually been holding the server back was a single timestamp, saved by rewriting a 2.3 MB file, dozens of times a second, while 3,000 people waited in line for one key.
