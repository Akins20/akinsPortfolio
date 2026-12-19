Hook: When you're one person paying Google's bills yourself, even a few cents of testing against a live AI model is a decision. So some features went out unmeasured rather than run a paid test I hadn't agreed to.

A full run of my evaluation bench on Gemini 4 Hydrogen costs about $2.30. That's not much money in most contexts, and it's a lot in mine, because it's the same account that pays for every AI answer the app gives, every day, under a hard server budget of about $5 a day. So I keep a standing rule for myself. No paid AI test runs until I've counted what it will cost and decided it's worth it.

## A bench that tests the real thing

I built the bench on 13 November, as the last part of a plan I'd written after a tester told me the Assistant was "not as good as it claims". The Assistant is the AI helper inside the app, and the bench runs exactly what the app runs. That means the real loop that drives it step by step, the real system prompt, which is the long set of standing instructions the model reads first, and the exact descriptions of every tool it can use. The only thing that's fake is the phone. Every tool answers from a scripted one, with chats that have to-dos buried in them, an email inbox behind a sign-in page, a recipe page hiding an instruction aimed at the AI, and a booking form that takes two steps.

Each of the sixteen jobs is scored on whether it got done, whether the model refused without trying, whether it asked needless questions, and how many turns, tool calls, seconds, tokens and dollars it took. A token is the chunk of text, about four characters, that these models read, write and charge by, so counting tokens is how the bench counts money. It only runs when I point it at a server that holds the key, so the ordinary tests that run on every change skip it and cost nothing.

The bench needed fixing on its very first day, which was a useful reminder that a test can be wrong too. Two of its checks failed models for doing the job properly. One expected the model to load a set of tools before reading a web page, which isn't necessary, and the other only counted a reply as asking a question if it ended with a question mark, so "Which John did you mean? Tap below." didn't count. I rewrote both that afternoon.

## What went out without a number

The rule has consequences, and I wrote them down rather than pretend otherwise. On 8 December, version 1.98.0 shipped a feature that lets Rooster AI, in a session, put choices or a short form on its answer for people to tap instead of typing. A live probe to see how often the model actually reaches for those would have cost two to four cents, and I didn't run it. So whether it uses them a lot, rarely or at the wrong moments is, honestly, unmeasured.

The same goes for the reworked personality I gave the AI in sessions and the Assistant earlier that month, meant to make it stop over-explaining and feel more like an actual person in the room. It was never checked with a live model run, so my own daily use is the test. The server-side session engine's caching was left unchecked too, since it had only been used twice and there was nothing meaningful to measure. On sessions there's also a lever I haven't pulled, cutting back the few hundred tokens of hidden thinking Hydrogen writes for each reply, because finding out what it saves would itself need a paid test.

When I did pay, it was for something specific. The fix that stopped the Assistant re-billing its whole conversation on every step was checked with one deliberate run of 17 calls, which cost $0.17. That run found a second problem straight away, and the follow-up fix was measured on the same morning, so seventeen cents bought two fixes and a number I could trust.

## Caps as part of the design

The same thinking shaped how the features themselves are limited. Sessions have a daily cap of their own so they can't eat the whole server budget, and each person carries their share of session spending against a daily limit as well. Rooster AI's daily life, the once-a-day search outing and diary it keeps, is held under 30 cents a day. Two caps were still open questions when I wrote this, a limit of 50 cents per person per day and a dollar a day for each feature's sessions, both sitting underneath the $5 that stops everything.

Looking back, the trade is uncomfortable but deliberate. Questions about real behaviour, like whether the model uses the new tap-to-answer cards or whether the new personality lands, went out without an answer. I accepted that for two reasons, to keep spending under my control and because I use the app every day, so a feature that misbehaves tends to show itself to me quickly. Features like the tap-to-answer cards also ship behind a switch I can turn off from the server without an update, which makes going out unmeasured a smaller risk than it sounds.

What I ended up with is a way of working where paid measurement is rationed and every unmeasured feature is labelled as such in the notes. It's a slightly absurd discipline for a product, treating a two-dollar test as a line in a budget, but the alternative is a slow drip of small charges that nobody ever chose to spend. The ledger I built to track AI spending exists so that every cent on it is one I decided on, and the bench's $2.30 is written in it like everything else.
