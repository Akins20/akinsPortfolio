Hook: My AI spending meter warns me at 80 percent of the day's budget and again at 100. For about an hour and a half after I built it, the second warning could arrive before the first, which read as if a spending block had just been lifted.

The meter exists because of something that went wrong the week before. The prepaid credits I keep with Google for the Gemini models behind the app's AI features had run out, and nothing told me. The first sign was that people's statuses had quietly stopped being checked, because the safety check that reads them runs on the same AI, so I only found out about the empty account by noticing a side effect.

## A budget that speaks up

So on 2 November I built a spend meter. Every call the server makes to Google now comes back with a count of tokens, the chunks of text Google charges by. The meter prices each call at the model's list price and adds it to a running total for the day. I set a daily budget of 5 US dollars. Once that's spent, nothing more goes to Google until midnight UTC, and routines, the scheduled jobs people set up in the app, wait rather than fail.

The meter also sends me two warnings, one when the day's spending crosses 80 percent of the budget and another when it reaches 100. Each goes out twice, by email and as a notification to my phone. The idea was a gentle heads-up followed by a firm one, a bit like the fuel light in a car coming on before the engine actually stops.

The way I first wrote the sending, though, could tell that story backwards. Each alert went out on its own goroutine, which in Go is a small, separate strand of work that runs alongside everything else. The appeal is obvious, because sending an email can be slow and nobody wants a request held up while the mail goes out. The catch is that goroutines come with no promise about order. If two are started a moment apart, either one can finish first, depending on which happens to get the processor, how quickly the mail service answers, and a dozen other things nobody controls.

## A warning that read like good news

In practice that meant the 100 percent alert could land in my inbox before the 80 percent one. Read in the order they arrived, the story they told was that spending had hit the limit and then dropped back to 80 percent, as if the block had just been lifted and the AI was running again. That was exactly the opposite of what was happening, and exactly the wrong thing to be told about money, because it invites you to relax at the moment you should be paying attention.

What I'm most glad about is that the full test suite caught it before it could mislead me for real. A test suite is the collection of small automatic checks that run the code and compare what happens with what should happen, and it was running all of them together that turned up this timing problem. The meter went in at five to one that afternoon, and the fix followed about an hour and a half later.

> A dropped alert gets logged, while a blocked request would hurt a real person.

## One courier instead of many

The fix was to stop starting a new goroutine for every alert. Each budget ledger, the running tally for the day, now has a single sender goroutine and a small queue, which works like an outbox tray with room for eight messages. When the meter raises an alert, it drops it in the tray, and the one sender takes them out strictly in the order they went in, so an 80 percent warning raised before a 100 percent one is always delivered first. Think of one courier carrying letters in order, where before I had a crowd of couriers all racing each other. When the ledger closes, the queue closes with it, so nothing is left waiting forever.

There's one more rule, and I made it on purpose. If the tray is ever full, the meter writes a line in the server's log saying an alert was dropped, and carries on, rather than waiting for room. It comes down to what matters more. The alert is raised in the middle of a real request, someone asking the AI for something, and making that person wait because my email queue had backed up would be the wrong way round. A dropped alert gets logged, while a blocked request would hurt a real person, and for a warning about spending, that's the right priority.

The meter was careful about repeats from the start, too. Each warning goes out once a day, and if the server restarts after a line has already been crossed, it remembers that the line was announced, since a restart is exactly the moment that could make it announce twice. When I later gave myself a way to change the budget while the server runs, on 13 November, the warnings were worked out again against the new figure. Raising the budget lets the 80 percent warning come once more at the right moment, and lowering it below what's already been spent stops the AI calls straight away.

## Why I keep it on the list

It's a small bug with a tidy fix, but I keep it on my list of stories for two reasons. It's a clean example of a concurrency bug, the kind that comes from several things happening at once, which stays invisible until the timing happens to fall the wrong way. On most days the two alerts would have arrived in the right order, and I'd never have known. And it's a reminder that running the whole test suite, rather than only the bit I think I've changed, earns its place.

When the warnings come now, the 80 always arrives before the 100, the fuel light before the engine stops.
