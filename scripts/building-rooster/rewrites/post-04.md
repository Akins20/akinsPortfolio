Hook: Two of my earliest apps were a research agent that came back with sources and a set of routines that ran on their own. Neither exists any more, and nearly everything the messenger relies on was tested inside them first.

On 20 October I retired an app called Scout and folded another, Cadence, into Tasks as a tab called Routines. The note I wrote that day was plain about the reasons. Scout duplicated what the assistant now did in chat, which was deep research with cited sources, while a separate Cadence app had split "things I need to do" from "things that run for me" across two apps nobody could tell apart. It was the right call, and yet those two small apps had done more for the product than almost anything else I'd built.

## A research agent that left something behind

Both of them came before the messaging side, built on the mini-app platform, which was my name for the set of small, focused apps living inside the main one and sharing a single AI loop. Their real job, as it turned out, was to shake out the pieces everything else would later reuse.

Scout was a research-and-plan agent. You'd ask it a question shaped like a decision, such as which of several options to pick, and it would open several real web pages in the app's built-in browser, read them and save what I called a Brief. A Brief held a recommendation, a comparison table, the key findings and the actual pages it had used as citations, along with a checklist of tasks you could add with one tap. What made it different from a chatbot was that it acted, since it drove a real browser. It also left behind a lasting record with its sources attached and tied to your own task list, rather than a chat reply that scrolls away.

Then it needed accounts and sync, so that your Briefs would follow you to a new phone. Sync just means keeping the same data on your phone and on the server, and I used a rule called last-write-wins, where if the same Brief had been changed in two places, the newer change simply replaced the older one. Deletions were handled with tombstones, which are small markers saying "this was deleted", so that a Brief you'd removed on one phone didn't come back from the server on the next sync. When I put that sync through an adversarial review, meaning one designed to attack the code rather than admire it, the review found eleven real issues. One of them was a leak between accounts on logout, and fixing all eleven left me with a sync layer I actually trusted.

## The axis of time

Cadence added the thing the platform had been missing, which was time. Until then the AI only ever did something when you asked, but with Cadence the same loop ran on its own, on a schedule, through what I called routines. A digest routine produced a summary on a set schedule, with sources, while a watch routine kept an eye on something and only raised an alert when the change was material. On the server a scheduler woke up every sixty seconds, found any routines that were due and ran them, and each alert carried two short notes, one saying what had changed and one saying why it mattered.

The results landed in an inbox in the app through the same sync Scout had proven. The first complete run still stands out for me. I created a daily-brief routine on the phone, it synced to the server, and within about a minute the scheduler had run it without being asked and pulled a digest with seven citations into the inbox.

## The same leak, a floor up

To be fair, proving a piece once didn't make it bulletproof everywhere it went. On 30 July, by which point the messenger was the heart of the app, I found that signing out cleared the assistant's tables but left every conversation, message, channel, workspace and cached photo on the phone. So the next person to sign in on that phone could read the previous account's messages until the first sync overwrote them. As the commit put it, that isn't stale data, because it's someone else's inbox.

It was the same kind of leak the Scout review had caught, only this time in a much bigger and more private part of the app. The fix was the same idea too, which was that signing out has to empty everything that belongs to the account. When I tested it on a phone, the six conversations, 178 messages, three workspaces and twelve channels all went to zero, along with the photo cache, while the theme colour stayed, since that belongs to the phone and not the account.

## Shipping something nobody could open

Meanwhile Scout had a quieter problem that I only found on 24 August, during an audit of the mini-apps. It had no tile in the Apps grid at all. Its screens existed, and the assistant was telling people to "open it in the Scout app", but there was no way to actually get there, so a whole feature, cited research that turned into tasks, had been shipping invisible. I added the tile and checked on a phone that it opened, and less than two months later I retired it anyway.

Looking back, the short life matters less than what was left behind. Neither Scout nor Cadence is what people open the app for today, but the orchestrator, the browser, the on-screen layouts, the account sync and the scheduler on the server all came from them. When the messenger needed an assistant, sync across devices and scheduled work on the server, I was reusing parts I'd already proven rather than inventing them under pressure, and I'd build hard infrastructure behind a smaller product first again.

Even the retirement left pieces in place. The sign-in store and the table of Briefs stayed so that nobody would be signed out and no data needed moving, the assistant's tools kept their old names, and an old Cadence link still lands on the Routines tab in Tasks.
