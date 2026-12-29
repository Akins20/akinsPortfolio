Title: Why my AI assistant paid full price on every step
Hook: Status lines at the top of each request changed on every step, so Google's cache could not be used. Moving them to the end lowered the cost per call.

On the morning of 26 November I read 14 days of Rooster's AI spend ledger, the server table recording every Gemini call and its cost. One feature dominated everything. The Assistant, the in-app helper for chats, browsing and tasks, accounted for roughly 99 percent of my input spend.

## Why input caching dominated the bill

Gemini bills separately for input tokens and output tokens, where a token is about four characters. Every API request resends the system prompt, tool descriptions, conversation history and the new question. Google discounts repeated prefixes through caching: if the start of a request matches a recent one byte for byte, cached tokens cost a fraction of fresh ones. Matching stops at the first changed line, so one edit near the top bills everything below it at full price.

On Gemini 4 Hydrogen, which I had put on the Assistant two weeks earlier, fresh input cost $1.50 per million tokens versus $0.075 cached, twenty times cheaper. A typical Assistant call sent around 36,000 tokens, yet only 60 percent hit the cache. Fresh input made up 82 percent of Hydrogen's bill. Output including hidden thinking came to just $0.43 out of about $3.50.

## Status lines at the top

The cause sat in the Orchestrator loop that steps the Assistant through tool calls. On every step it rebuilt the system prompt with lines that kept changing. Those lines named which apps were loaded, each app's status, current plan progress and a note when browsing ran long.

I had added most of those lines on 13 November so the Assistant would track multi-step plans and remember loaded apps. Both features worked, yet putting them at the top broke the cache every time a step ticked off or a browser page moved. Hydrogen followed plans more strictly and ticked more steps than 3.8 Flash. That is why Flash hit 83 percent cached while Hydrogen sat at 60.

{{diagram}}

## Moving the changes to the end

At 07:52 on 26 November I moved every changing line out of the system prompt. The system prompt now keeps only what stays put for the conversation: the day's date and the guides for active apps. Step-by-step status rides in a short note attached to the last turn of the request. That note is never saved into history.

In the same pass I trimmed carried context. I borrowed Anthropic's rule to shorten old material only when the saving beats the single cache break it causes. A reply keeps its newest 3 rounds of tool results whole, or 4 for browser jobs, and shortens older results only when that frees at least 12,000 tokens. New questions replay 2 prior replies instead of 6. Any tool result over 420 characters stays whole on the phone behind a reference that a recall tool can read back. I ruled out history summaries because summaries lose exact dates, amounts and names.

## Checking 17 live calls

I ran 17 live test calls for $0.17 in total. Steps inside a reply landed at 83 to 86 percent cached, while the first call of every new reply still hit 0 percent. The newest question carried a minute timestamp that vanished once it was no longer the newest turn, which changed the start of history on every reply.

Fifteen minutes later I moved that minute timestamp into the trailing step note too. First calls jumped from 0 to 77 and 78 percent cached. Across those 17 calls the average dropped to about 1 cent per call against roughly 2.7 cents over the previous two weeks, though a morning test is smaller than two weeks of live use. Half an hour later I also moved the Assistant back to 3.8 Flash because fresh input was still pricey on Hydrogen. Later that day I applied the same fix to AI sessions, which had put the minute, asker and shared board at the top of their instructions.

The fixes shipped in version 1.94.0 on 27 November. Four days later I found that very long chats still broke the cache once they outgrew their budget because the window slid forward one turn per question. I changed it to hold still and jump forward in chunks. Real December traffic in the ledger remained to confirm the long-term drop.
