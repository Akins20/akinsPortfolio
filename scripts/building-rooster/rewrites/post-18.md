Hook: Before I built any screen for talking to the AI on a call, I needed one number, which was whether live voice AI could fit inside a budget of about $5 a day. So I measured it, and the first minute and the tenth minute told very different stories.

The first minute of my test call cost about 2.4 cents, and if every minute had cost the same I'd have had nothing to write about. By the end of the call each minute was costing between 13 and 14 cents, more than five times as much, even though I was doing exactly the same thing in minute ten as in minute one. Working out why became the whole design of the in-call AI, before I had drawn a single button for it.

The reason I cared so much was money. I ran the app's AI on a target of roughly $5 a day, shared across everything, including the chat AI that people were already using, and live voice is the kind of feature that could swallow that in an afternoon. So on 6 November I built a spike, which is a quick, throwaway-quality experiment meant to answer one question, and I didn't touch the interface until it had answered.

## A relay, a probe and ten noisy minutes

The spike had two parts. The first was a relay on my own server, sitting between the phone and Google's Gemini Live, the model that listens and talks back in real time. It held a WebSocket to Google, which is a connection that stays open so both sides can keep sending without asking again, more like a phone line than a letter. The relay existed so that the phone never held my Google key and never got to choose what the model was told, since the server opens the connection with its own settings and passes only audio and tool answers through.

The second part was a probe, a small program that pretends to be a person by streaming recorded speech into the relay at the speed it would really be spoken. Then I ran a real session of about 10 minutes and 66 turns, with a question roughly every 9 seconds, which is close to the worst case anyone would produce on a real call.

Speed held up better than I'd feared. The first sound of a reply arrived between 0.52 and 0.84 seconds after a question ended, with a median of 0.60 seconds, and nine replies in ten came back within 0.77 seconds, the slowest at 1.03. That was from a tester a long way from the server, going out to Google and back.

The bill was where things got interesting. Five minutes came to about $0.39, ten minutes to about $1.05, and with nothing holding it back a session reached about $1.39.

## Why the tenth minute cost more than the first

To make sense of that you need to know what a token is. These models don't count words or seconds; they count tokens, which for text are small pieces of words and for audio are short slices of sound, and they charge by the token. In my measurements both voices, the person's and the AI's, ran at about 20 tokens for every second of speech, the AI's reply added about 26 tokens a second, and each turn carried another 24 tokens of text on top.

The catch was in how those tokens are billed. Every time the model answers, it rereads the entire conversation so far, and you pay for all of it again on every turn. In other words the first question costs only itself, while the sixtieth question costs itself plus the fifty-nine before it, so without a limit the cost of each turn keeps growing for as long as the call lasts.

{{diagram}}

The fix for that is a sliding window, which tells Google to forget the oldest part of the conversation once it gets too long. I set it to kick in at 6,000 tokens and trim back to 3,000, which is roughly the last two to four minutes of talk, and it turned an endless climb into a sawtooth. Even then the numbers didn't line up neatly, because the prompt size Google reported ran at about 1.6 times my trigger, so the window actually bit at around 9,650 reported tokens and fell to about 4,600.

## Two facts that saved the plan

Two findings rescued the economics. The first was that silence on an open microphone isn't billed, so the 20-second gaps I left in the test added nothing at all. That meant a phone could stream its microphone the whole time, the way a normal call does, without being clever about when to send. The second was that several short calls cost less than one long one, because every call starts with an empty conversation and nothing to reread.

Put together, a 10-minute call came to about $1, so the $5 a day would cover roughly five such calls across everyone, and still share that money with the chat AI.

That made one thing clear, which is that limits had to live on the server and never only in the app, because anything enforced on a phone can be switched off by whoever holds the phone. The relay itself already counted every second against a minutes ledger for each person, over a week and over a day, and it priced each turn's usage figures from Google into a spend ledger that could end a session. Half an hour later came a ceiling of $2 a day for any one person's AI calls, and switching the feature off on the server now ended calls already in progress instead of only refusing new ones.

## The one saving I refused

There was an obvious way to cut the bill further, which was to make the AI forget more, and I decided against it that same day. A voice assistant that loses track of what you said three minutes ago feels broken in a way people notice at once. So for direct calls with the AI I removed the context trigger and accepted the worst case of about $1.39 a call. The comment in the relay's code still records that the trigger has been unset since that decision on 6 November.

Eleven days later, on 17 November, I came back to the numbers with real use behind them. At about 13 cents a minute after the first, the weekly allowance of 10 minutes for direct calls and 5 for calls between people had become the largest single cost, so I cut both to 3 minutes a week. Sixteen minutes after that commit, those limits could be changed on the server while it was running, checked against a sensible range and logged, so the next adjustment wouldn't need a new release or even a restart.

I understood the bill before any call screen shipped, which is the order I'd want again. The cheapest minute I ever measured was the first one, at 2.4 cents, and everything after it was the price of remembering.
