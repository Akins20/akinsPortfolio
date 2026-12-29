Title: Why some AI features shipped without a paid test
Hook: One full run of my AI tests costs about $2.30, and the whole app has $5 a day. I decide on each paid test and write down what went out untested.

A full run of my Assistant test bench on Gemini 4 Hydrogen costs about $2.30. That is small for a company, yet I pay Google's bills myself. My server runs on a hard daily budget of about $5 shared across every user's AI answers. Because of that, no paid AI test runs until I price it and decide it is worth the spend.

## Testing the real Assistant loop

I built the test bench on 13 November as the last piece of a plan after a tester told me the Assistant was "not as good as it claims". The bench runs the real orchestrator loop, the real system prompt and the real tool descriptions. Only the phone is scripted. Fake tools supply chats with hidden to-dos, an email inbox behind a login screen, a recipe page hiding a prompt injection and a two-step booking form.

Each of the 16 jobs is scored on completion, whether the model refused without trying, and whether it asked needless questions. It also records turns, tool calls, seconds, tokens and dollars. Tokens are chunks of about four characters that models charge by. The bench only runs when I point it at a server holding the API key, so routine tests on every code change skip it and cost nothing.

On its first day the bench itself had two bugs that failed models for doing the right thing. One check required loading a toolset before reading a web page even though it was not needed. The other only counted a reply as asking a question if it ended with a question mark, so "Which John did you mean? Tap below." did not count. I fixed both checks that afternoon.

## Features that shipped without a live number

Rationing paid tests means some changes ship unmeasured, and I mark them that way in my notes. On 8 December, version 1.98.0 shipped tap-to-answer choices and short forms inside AI sessions so people can tap instead of typing. Checking how often the model reaches for those cards would have cost two to four cents. I skipped the run.

The reworked personality I wrote for sessions and the Assistant earlier that month also went out with no live bench run. It was meant to stop long explanations, and my own daily use is the test. Server-side session caching went unchecked because it had only run twice. I also left untouched the option of cutting the few hundred hidden thinking tokens Hydrogen writes per session reply, since checking the saving requires a paid test.

When I did pay, it targeted one concrete bug. Checking the prompt-cache fix for the Assistant took one run of 17 calls for $0.17. That run caught the minute-timestamp cache break straight away, and the follow-up fix was measured the same morning.

## Caps built into every feature

The same budget limits sit inside the features themselves. AI sessions have their own daily cap, and each user has a daily session limit too. Rooster AI's daily news outing and diary stay under 30 cents a day. Two extra caps stayed open in my notes: 50 cents per person per day and $1 a day for each feature's sessions, both underneath the $5 server cutoff.

Shipping unmeasured features works because I use Rooster every day and spot bad behaviour quickly. Features like tap-to-answer cards also sit behind server switches I can turn off without an app update. Every paid test, including the $2.30 bench run, goes into the same spend ledger as live user traffic.
