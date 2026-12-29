Title: My AI spend meter showed three times the real cost
Hook: The meter charged cached tokens at the full price for 11 days. I noticed it while adding prices for a new model.

Near the end of October my prepaid Google credit ran out with no warning in Rooster, and Gemini features stopped working. On 2 November I built a server spend ledger that records every Gemini API call and its cost, with a $5 hard daily cap. Once the daily cap hits, the server stops calling Google until midnight UTC and sends me alerts at 80 and 100 percent.

## The cached-token omission

Every Gemini response reports token counts for input and output, where a token is about four characters. My meter multiplied those counts by each model's list price and stored the result by feature and user. I also coded in Google's announced 2027 price changes with their start dates. Any unknown model was billed at the highest rate so a mistake would overcount instead of looking free.

I missed cached input. When the start of a request matches a recent one, Google serves those tokens from cache at a steep discount. On Gemini 4 Hydrogen, fresh input costs $1.50 per million tokens versus $0.075 cached, twenty times cheaper. Google's report says how many tokens came from cache, yet my meter ignored that field and billed every input token at full price.

## Why the error tripled the Assistant's bill

That gap mattered heavily because of how the Assistant works. Every step resends a long system prompt, tool declarations and conversation history, and most of that repeats across turns. Out of 31.5 million recorded input tokens in the ledger, about 23.8 million came from cache, roughly three in four.

Billing three quarters of input at twenty times its real rate put the reported Assistant bill at about three times the true cost. Every cost read-out over those 11 days carried that error. Because it overstated spend instead of hiding it, nothing looked wrong.

## Caught while adding Hydrogen

I noticed the bug on 13 November while adding Gemini 4 Hydrogen to the meter after testing it against 3.8 Flash. Reading Google's pricing table for Hydrogen made the cached input line impossible to miss. I fixed it in the same commit that put Hydrogen on the Assistant. Cached tokens now use each model's cached price, and fall back to full price only when no cached rate is written down.

Catching it that morning prevented a self-inflicted outage. Hydrogen's full input rate was double Flash's, so the old meter would have hit the $5 daily cap early and shut off AI while real spend stayed well under budget.

The corrected figures also changed my view of Hydrogen versus Flash. On 26 November the fixed ledger showed that fresh input made up 82 percent of Hydrogen's bill. That led straight to the prompt cache-miss fix and moving the Assistant back to Flash that morning.

## Tracking cached share and peak prompt size

Alongside the price fix, I added two numbers to the ledger using Google's own prompt counts: cached share and biggest prompt. The server status view displays both next to daily spend.

Cached share shows whether the long start of each request is reused or re-billed at full price. Biggest prompt shows when long conversations creep toward my limits. Once the meter priced cache hits at the cached rate, the reported Assistant bill fell to roughly a third of what I had been looking at.
