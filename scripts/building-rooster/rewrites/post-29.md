Hook: For eleven days, the meter I built to watch my AI spending reported about three times what I was really paying. It was wrong in the cautious direction, which is exactly why I didn't notice.

The meter exists because of a failure. Near the end of October the prepaid credit on my Google account ran out, and nothing in the app said so; I only found out when features that depended on Gemini quietly stopped working. So on 2 November I built a spend ledger, a table on the server where every call the app makes to Google is written down along with what it cost, and a hard daily budget of $5 on top of it. Once the day's budget is gone, nothing more goes to Google until midnight UTC, and I get a message at 80 and 100 percent.

## How the meter worked out a price

Every answer Google sends back comes with a small report of how many tokens were used. A token is a chunk of text of about four characters, and it's the unit these models are priced in, with separate rates for what you send in and what comes back. The meter took those counts, looked up the list price for the model, multiplied, and added the result to the ledger under the right feature and the right person. I even wrote in the 2027 prices Google had already announced, each with the date it starts, so the meter would switch over without me having to remember. If a model ever turned up without a price, it was charged as the most expensive one, so a mistake would overcount rather than come out free.

What I missed was the cache. When the start of a request matches the start of a recent one, Google serves that part from its cache and charges a small fraction of the normal price for it. On these models the gap is enormous, since cached input on Gemini 4 Hydrogen costs $0.075 per million tokens and fresh input costs $1.50, so a cached token is twenty times cheaper. Google's report says how many of the tokens came from the cache, but my meter ignored that number and charged every input token at the full rate.

## Why a small omission made a big error

On most apps that might have been a rounding error. On mine it wasn't, because of how the Assistant works. The Assistant is the AI helper inside the app, and every request it makes carries a long set of standing instructions, the descriptions of every tool it can use and the conversation so far. Most of that is the same from one step to the next. So most of each request can be served from the cache. Across all the input the meter had ever recorded, 31.5 million tokens, about 23.8 million had come from the cache, roughly three in every four.

When three quarters of what you're measuring is priced twenty times too high, that mistake becomes most of the figure. The meter put the Assistant's cost at about three times the real bill. Every cost comparison I'd read in those eleven days carried the same distortion, always in the same direction, and since it was overstating costs rather than hiding them, it felt like the safe kind of wrong.

## Found while pricing something else

I found it on 13 November, and only because I was adding a new model. That morning I had tested Hydrogen against 3.8 Flash for the Assistant, and to put Hydrogen into the meter I had to read Google's pricing page carefully, cached rate included. At that point the gap was impossible to miss. The fix went into the same change that made Hydrogen the Assistant's model, and it was a small one. The meter now charges cached tokens at the cached rate, and falls back to the full rate only for a model that has no cached price written down.

The timing mattered more than the size of the fix. Hydrogen's full price was double Flash's, so with the old meter, its inflated numbers would have used up the $5 daily budget early and switched the AI off for everyone on a day when real spending was nowhere near it. My own safety net would have caused an outage.

It also meant going back over decisions I'd already made. The argument about Hydrogen against Flash, in particular, looked different once cached input was priced correctly, because the more of a request is cached, the less the price of fresh input matters, and the more it matters when the cache misses. That second half later decided things. When I read the corrected ledger on 26 November, fresh, uncached input turned out to be 82 percent of Hydrogen's bill, which sent me after the cause of the misses and, the same morning, back to Flash.

## Two numbers I watch now

What lasted longest wasn't the corrected price but two new numbers. Alongside the spend, the ledger now keeps how many tokens came from the cache and how big the largest real request was, using Google's own count of the prompt rather than my estimate. My read-out on the server shows them as the cached share and the biggest prompt.

Both matter because they show the shape of the bill instead of just its total. The cached share tells me whether the expensive front of each request is being reused or re-billed, and the biggest prompt tells me whether a long conversation is creeping towards the limits I set. Almost every piece of cost work I did over the following weeks, from moving changing lines out of the instructions to holding a conversation's starting point still, depended on watching those two figures move.

Before the fix, the meter had overstated the cost and told me nothing about why. After it, the reported Assistant bill dropped to about a third of what I'd been looking at, and the first thing I check in the read-out is no longer the dollar figure but the share that came from the cache.
