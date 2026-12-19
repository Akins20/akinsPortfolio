Hook: Almost all of my AI bill came from one feature, and the cheap, cached part of each request kept going missing on exactly the longest jobs. The cause was a habit I had picked up only two weeks earlier.

On the morning of 26 November I sat down with the spend ledger, the small table on the server where every call the app makes to Google's Gemini models is written down with what it cost, and I read the last fourteen days. One line swallowed everything else. The Assistant, the AI helper that lives inside the app and can open your chats, a browser and your tasks, accounted for roughly 99 percent of all the money I was spending on input.

## What you actually pay for

To see why that mattered, it helps to know how these models charge. Text is measured in tokens, which are small chunks of words, about four characters each, and you pay separately for the tokens you send in and the tokens the model writes back. The tokens you send in are the whole request. That starts with the system prompt, which is the standing set of instructions telling the model who it is and how to behave, and then come the descriptions of every tool it's allowed to use, the conversation so far, and finally the new question. The model remembers nothing between calls, so all of that is sent again every single time.

Google softens the blow with caching. If the start of a request is word for word the same as the start of a recent one, it serves that part from its cache and charges a fraction of the price. It's a bit like a print shop that only charges full price for the pages you changed. The catch is that the matching stops at the first difference, so everything after a changed line is billed as new, even if it's identical to last time.

The numbers in the ledger showed the gap clearly. On Gemini 4 Hydrogen, the faster model I'd switched the Assistant to a fortnight earlier, fresh input cost $1.50 per million tokens and cached input cost $0.075, which is twenty times cheaper. A typical call carried around 36,000 tokens, yet only 60 percent of that was coming from the cache, so the full-price part made up 82 percent of Hydrogen's bill. The words the model wrote back, including its thinking, came to just $0.43 out of about $3.50. Input was the whole story, and the fresh, uncached input was most of it.

## The lines I had put at the top

The cause sat in the Orchestrator, the loop that runs the Assistant step by step, deciding which tool to call next and feeding the result back to the model. On every step it rebuilt the system prompt, and into that prompt it wrote a handful of lines that changed constantly. There was a line naming which apps were loaded, a status line for each one, the progress of the current plan, and a note when a browsing job was running long.

The awkward part is that I had added most of those lines myself on 13 November, as improvements. One change taught the Assistant to make a plan for a multi-step job and tick it off, and put the open steps in front of the model on every turn so it wouldn't stop halfway. Another named the loaded apps on every turn so the model wouldn't forget what it had. Both worked, but both lived at the very top of the request, so every time a plan step was ticked or the browser moved, the first few lines changed and the cache broke right there. Everything below, meaning all the tool descriptions and the entire conversation, was billed at full price again on every step.

That also explained the difference between the two models. Hydrogen follows its plans more closely than the older 3.8 Flash and ticks more steps along the way, which is why Flash was managing 83 percent cached while Hydrogen sat at 60.

{{diagram}}

## Moving the changes to the end

So the fix, which I committed at 07:52 that same morning, was mostly about order. The system prompt now holds only what stays put for the whole conversation, the day's date and the guides for the apps in use. Everything that changes from step to step rides instead in a short step note attached to the last turn of each request, and that note is never saved into the history, so it can't poison the next request either. The long, expensive front of the request now stays identical, and only the tail moves.

While I was in there I also trimmed what the Assistant carries. I borrowed an idea from Anthropic's writing on context engineering, which is to shorten old material only when the saving pays for the one cache break that shortening causes. In practice a reply keeps its newest three rounds of tool results whole, four for browser jobs, and older results are shortened only when that frees at least 12,000 tokens. A new question now replays two earlier replies instead of six. Nothing is thrown away, because any tool result longer than 420 characters is kept whole on the phone under a reference, and a recall tool lets the model fetch it, or just the lines it needs, rather than guessing or running the step again.

I did consider the obvious alternative of summarising the whole history into a paragraph, but I rejected it. A summary loses exactly the figures the Assistant needs to get things right, like an amount, a date or a name in a list, and once a detail is summarised away there's no getting it back.

## Seventeen calls, seventeen cents

Then I paid for a deliberate live check, 17 calls for $0.17 in total. Steps inside a reply were now landing 83 to 86 percent cached, which was what I'd hoped for, but the first call of every new reply was at zero. The reason was one tiny detail. The newest question carried a stamp of the minute it was sent, and that stamp dropped off once the question was no longer the newest, so the start of the conversation was different on every reply and Google billed all of it fresh.

Fifteen minutes after the first fix, I moved the minute into the step note as well, and the first call of a reply went from 0 to 77 and 78 percent cached. Across the check each call cost about a cent, against roughly 2.7 cents a call over the previous fortnight. That isn't a perfectly fair comparison, since a handful of test questions on one morning aren't two weeks of real use, but it pointed the right way. Half an hour later I also moved the Assistant back to 3.8 Flash, because with fresh input dominating the bill, Hydrogen's higher price for it was the wrong side of the trade. Later that day the AI sessions feature got the same treatment, since it had been putting the minute, the asker and the shared board into its instructions in exactly the same way.

The work shipped in version 1.94.0 on 27 November, though it wasn't quite the end. Four days later I found that very long conversations still broke the cache in a different way, because once a chat outgrew its budget, its starting point slid forward by one turn with every new question. That needed its own fix, a window that holds still and then jumps forward in one go. And the proper test, reading real December traffic in the ledger rather than seventeen calls I'd made myself, was still owed when I wrote this.

> The long, expensive front of the request now stays identical, and only the tail moves.

The ledger will say whether it held. What I already know is that the expensive part of every request had been a few lines of status at the top, each one honest and useful, and each one quietly re-billing everything underneath it.
