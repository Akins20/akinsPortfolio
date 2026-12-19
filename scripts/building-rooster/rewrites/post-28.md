Hook: Gemini 4 Hydrogen answered a third faster than the model it replaced and got nothing wrong. I still took it off the Assistant thirteen days after switching, and then a week later put it somewhere else entirely.

On 26 November, at about half past eight in the morning, I moved the Assistant back to Gemini 3.8 Flash. It was a one-line change on the server, because every copy of the app asks the server which model to use, so flipping the default moved everyone at once. What made it uncomfortable was that the model I was walking away from was better in the way people notice most, and I had the measurements to prove it.

## Forty-eight runs on 13 November

Thirteen days earlier I had set up a fair fight. A model, for anyone who hasn't had to think about it, is the AI itself, the thing that reads a request and writes the answer. Google offers several at different speeds and prices. 3.8 Flash was the Assistant's fast model at the time, and Gemini 4 Hydrogen was the newer one. Rather than trust a benchmark someone else had run, I tested both on the Assistant's real setup. That meant the actual system prompt of about 26 KB, which is the long block of standing instructions the model reads before every request, and the exact list of tools it can call. That came to eight everyday jobs, each run three times on each model, so 48 runs altogether.

Both models got all 24 of their jobs right, so accuracy wasn't the question. Speed was, and Hydrogen won it everywhere. The time to finish a whole job fell by about a third at the median, ranging from 11 to 58 percent faster depending on the job. The first word of an answer arrived 17 percent sooner, and the little titles the app writes for each conversation came back 58 percent faster. On a phone, a third off the wait is the kind of difference you feel without being told about it.

So I switched the Assistant to Hydrogen that same day, 13 November. Older builds of the app that still asked for 3.8 Flash by name were allowed to keep it, so nobody's app broke while the update rolled out.

## Where the extra money came from

The money side had been visible from the start, and I went ahead anyway. On the real mix of things people ask, each Hydrogen call cost about 76 percent more than a Flash call. Part of that was price, but part of it was behaviour. Hydrogen follows the step-by-step plans the Assistant makes more faithfully, which often means one extra round trip on jobs that use several tools, and it runs a web search about twice as often. Each of those habits makes for a better answer, and each one sends more words to Google.

My argument for living with it was the calendar. Google had already announced that 3.8 Flash would double in price on 1 January 2027, and against that future price Hydrogen came out 12 percent cheaper. In other words I was paying extra for speed now on the understanding that the sums would flip in a few weeks.

What I hadn't fully weighed was how much of the bill came from one particular kind of token. A token is a small chunk of text, roughly four characters, and both what you send and what comes back are counted in them. Google charges far less for input it has seen recently and kept in its cache, and far more for fresh input. On Hydrogen, fresh input cost roughly twice what it cost on Flash until January, and when I finally read the ledger on 26 November, fresh input turned out to be 82 percent of the Assistant's bill. That morning I fixed the reason so much input was going uncached, which is a story of its own, and half an hour after that fix I moved the Assistant back to Flash. I gave up a speed win I had measured carefully, because the part of the bill it made more expensive was nearly the whole bill.

## The quirks I hit along the way

Testing Hydrogen also taught me a few things about how these models misbehave at the edges. Both models now think before they answer, writing hidden reasoning that you pay for but never see. There's a setting that's supposed to switch that thinking off by giving it a budget of zero, and Hydrogen accepted the setting without complaint and went on thinking anyway. The lowest named thinking level, "minimal", was flatly rejected with an error on both models.

The strangest one involved output limits. You can tell a model the most it's allowed to write, and I had a small limit of 1,024 tokens on the short comment the AI adds when it steps into a conversation. On Hydrogen that often came back completely empty, because the thinking happens inside the same limit, so it used up the allowance reasoning and had nothing left for words. I raised the cap to 4,096 and set the thinking level to low. One more detail mattered for cost later on, which was that Hydrogen only offered automatic caching, at $0.075 per million cached tokens, with no way for me to manage the cache directly.

## Sessions, a week later

That might have been the end of Hydrogen in the app, except that the AI sessions started to crawl. Sessions are the feature where Rooster AI joins a conversation between people and answers when someone asks it something, and they were running on 3.8 Flash. From the evening of 1 December, with no change on my side at all, Flash began taking an absurd time to answer. These were small requests, a single turn with no tools, and still answers were arriving 40 seconds to well over a minute later. On the morning of 3 December one waited 45 seconds for its first word without doing any thinking at all, and another hung for 85 seconds before failing on Google's own timeout.

I ran Hydrogen against the same kind of question, a three-turn exchange, five times, and it answered in 5 to 8 seconds, cleanly, every time. The cost side barely registered, since sessions had cost $0.56 in total up to that point, with the busiest day at $0.34. So on 3 December I moved sessions, and only sessions, to Hydrogen, while the Assistant stayed on Flash.

That leaves the two features on different models for different reasons, which looked messy to me at first and now looks right. The Assistant sends long requests all day, so the price of input is what hurts it, and the cheaper model wins. Sessions send short requests where a person is sitting there waiting, so the delay is what hurts, and the faster model wins. Hydrogen is clearly quicker and no less accurate, but its money case only arrives in 2027, when Flash's price doubles.

There's one lever on sessions I haven't pulled. At the low setting Hydrogen still writes about 450 to 560 tokens of hidden thinking for every reply, and cutting that could make it faster and cheaper again. Finding out would need a paid test that I haven't approved yet, so for now it sits on the list, next to a calendar date in January when the Assistant's sums change again.
