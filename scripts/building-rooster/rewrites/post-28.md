Title: Gemini 4 Hydrogen compared with 3.8 Flash
Hook: Hydrogen was a third faster and just as accurate. Fresh input cost twice as much, so the Assistant went back to Flash after 13 days.

At about 08:30 on 26 November I switched Rooster's Assistant back from Gemini 4 Hydrogen to Gemini 3.8 Flash. Phones fetch their default model from my server, so a one-line server change moved everyone at once. Hydrogen had beaten Flash on speed in my own tests 13 days earlier, yet the spend ledger pushed me back.

## 48 runs on 13 November

On 13 November I tested 3.8 Flash against Gemini 4 Hydrogen on the Assistant's real setup: the system prompt of about 26 KB and the live tool list. I ran 8 everyday jobs three times on each model, 48 runs in total.

Both models got all 24 of their jobs right. Hydrogen won on speed across every job. Median total job time dropped by about a third, from 11 to 58 percent faster. First words arrived 17 percent sooner, and automatic chat titles came back 58 percent faster. I switched the Assistant to Hydrogen that day while letting older app builds that requested 3.8 Flash by name keep it.

## Why the bill pushed me back

Hydrogen cost about 76 percent more per call on real requests. Part came from list prices and part came from behaviour. Hydrogen followed multi-step plans more strictly, which often added an extra round trip on multi-tool tasks, and it ran web searches roughly twice as often.

At first I planned to absorb the gap until 1 January 2027, when Google's announced price hike doubles 3.8 Flash and makes Hydrogen 12 percent cheaper. Until January, however, Hydrogen's fresh input cost roughly double Flash's. When I read the spend ledger on 26 November, fresh input made up 82 percent of the Assistant's bill. Half an hour after fixing the prompt cache misses that morning, I moved the Assistant back to Flash because fresh input was nearly the whole bill.

## Model quirks found in testing

Testing Hydrogen turned up several quirks. Both models generate hidden thinking tokens that you pay for. Passing a thinking budget of zero was accepted by Hydrogen without error while it kept thinking anyway. The lowest named thinking level, "minimal", failed with an error on both models.

Output limits also caused blank replies. I had capped short in-chat AI comments at 1,024 tokens, and Hydrogen often returned empty text because hidden thinking used up the same allowance. I raised that cap to 4,096 tokens and set thinking to low. Hydrogen also offered only automatic caching at $0.075 per million cached tokens, with no manual cache controls.

## Moving AI sessions to Hydrogen a week later

Hydrogen returned on 3 December for a different feature: AI sessions, where Rooster AI joins a chat between people and replies when asked. From the evening of 1 December, with no change on my side, 3.8 Flash slowed badly on those small single-turn, no-tool requests. Replies took 40 seconds to over a minute. On the morning of 3 December one request waited 45 seconds for its first word with no thinking, and another hung for 85 seconds until Google timed out.

I ran Hydrogen five times on a three-turn exchange and got answers in 5 to 8 seconds every time. Sessions had spent only $0.56 in total up to that point, with $0.34 on the busiest day. On 3 December I moved sessions alone to Hydrogen while keeping the Assistant on Flash.

The split matched each feature's workload. The Assistant sends large requests all day where input price dominates, while sessions send short turns where waiting hurts most. One lever on sessions stayed untested: at low thinking, Hydrogen still writes 450 to 560 hidden thinking tokens per reply. Testing a cut waits on a paid run I have not approved yet, alongside the January 2027 price change.
