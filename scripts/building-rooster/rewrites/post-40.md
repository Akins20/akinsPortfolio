Hook: I wanted to be able to switch an expensive feature off in seconds, without shipping an app update and waiting for people to install it. Then an audit showed that most of my switches only hid a button, while the server carried on doing the costly work behind it.

Some parts of the app cost real money every time someone uses them, and the AI features cost the most, because every question to the assistant or every call transcribed is a bill from Google for the Gemini model behind it. If one of those ever started running away, or a bug made it loop, I didn't want my only option to be building a new version of the app, getting it through the Play Store and then waiting for people to update. Pausing something expensive should take a minute, not a release.

## A file the server rereads every ten seconds

So on 26 October I built feature flags, which are simply named on and off switches that the app checks before it shows or runs a feature. Mine live in one small JSON file, a plain text format of names and values, sitting beside the server's data. When I edit that file, the server notices and rereads it within about ten seconds, with no restart, no release and nobody's connection dropped, and it passes the current set of switches to each phone on a request the app already makes regularly. Deleting the file turns everything back on, while the server's startup settings provide the defaults and the file overrides them.

The rule I cared about most was that anything not named in the file is on. I enforced that in three separate places, because there are three different ways a name can go missing. An older server might send no switches at all, a newer server might name a feature that an older copy of the app has never heard of, and I might simply mistype the file, in which case the last good set stays in force. In each of those cases, working features stay standing.

That choice is called failing open, and I made it on purpose. The alternative, failing closed, would mean that a typo in a config file could quietly hide something that works perfectly well, and a feature nobody had thought about must never vanish just because nobody remembered to mention it. I also gave chat AI its own switch, separate from the assistant, so I could pause the expensive assistant while keeping cheap things like translation running.

## The audit on 6 November

For eleven days I believed I had kill switches. Then on the morning of 6 November I went through what the server actually enforced, feature by feature, and the answer was uncomfortable. The server honoured only about four of them, namely AI in calls, Status, the organisation features and the official account. For almost everything else, the switch only hid a button in the app. Turning off the assistant, chat AI, routines or research made the button disappear, but anyone holding the app's key could still call the server directly and spend my money, so the switches I'd built to stop spending mostly stopped people from seeing it.

I reworked it that same morning, in four changes over about twenty minutes. Now one set of switches is built when the server starts and handed to every route, a route being one of the addresses the app talks to, so every part of the server reads the same answer. The AI gateway, which is the doorway every AI request passes through on its way to Google, now refuses any request whose switch is off with a clear "feature off" reply. Research and automatic titles refuse too, and the scheduler that runs people's routines stops.

The same audit caught calls, cloud storage, stickers and the social side of the app, whose switches had only hidden screens or, in some cases, done nothing at all. With calls switched off, the server now refuses to hand out relay credentials or ring anyone, which matters because the relay that carries call audio and video when two phones can't reach each other directly bills by the gigabyte. Ending a call always works, though, since a switch should never trap someone in one. Cloud storage stops taking new files but keeps existing ones readable, and Social stops taking posts and comments.

It went the other way too. The audit found that the app had never even read some of the switches, chat AI, calls, stickers and transcription among them, and that the assistant could be reached around its own switch through a couple of side doors. Those were closed in the app at the same time, and a refusal from the server now reads, in plain words, "This is switched off right now."

> The switches I'd built to stop spending mostly stopped people from seeing it.

## Testers, rollbacks and what the meter can see

A few minutes later I added one more piece. A second, separate file lists named test accounts per feature, so I can switch something on for a handful of people while it stays off for everyone else. Keeping it in its own file was deliberate, because if I ever roll the server back to an older build, that build reads the main switch file exactly as it always did, and a mistyped testers file turns nothing on.

Alongside the switches sits a meter, also built on 26 October, which counts what the AI is being used for, per purpose, per day. It counts calls and bytes rather than tokens, which are the chunks of text Google actually bills by, and that's a limitation I wrote down plainly. The gateway streams each answer straight through to the phone without reading it, so the token counts that Google tucks into its reply never pass through anything that could count them, and bytes are only a rough stand-in. The honest signal is the ratio between purposes, which tells me which feature is spending the most, rather than an exact bill.

## The cost of failing open

Failing open has a real cost, and I'd rather name it than pretend it away. A brand-new feature is live the moment it ships, until someone explicitly names it in the file and switches it off, so the safety net only catches what I remember to hang in it. To make sure the file itself can't be changed carelessly, I set up the AI coding assistant I build with so that it refuses to write to the flag files without my explicit approval for each change.

What I have now is the thing I thought I had on 26 October. The assistant, AI in calls, transcription, cloud storage and calls are switched on the server, where the money is actually spent. I can turn any of them off in about ten seconds, and nobody's phone needs to know anything more than the reply it gets back.
