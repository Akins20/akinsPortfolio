Hook: My AI limits were counted in characters and only ever capped the conversation history, which left the most expensive part of a request free to grow. Fixing that took one morning, and fixing what the fix did to the cache took most of November.

The rule I set myself on 12 November was short. Every AI budget would be counted in tokens, not characters, and it would cover the whole request rather than one part of it. A token is the unit these models actually read and charge by, a chunk of text of about four characters, and since input tokens were already the largest part of my bill, it made no sense to be measuring something else.

## What the old limits missed

Before that morning, the limits looked sensible on paper. The draft of an AI session, the feature where Rooster AI joins a conversation between people, kept the last 20 lines of the chat at up to 600 characters each. The Assistant, the AI helper inside the app, kept up to 160,000 characters of history, which is roughly 40,000 tokens.

The trouble was what those numbers left out. Each request carries far more than the history, starting with the system prompt, the standing instructions that tell the model who it is and how to behave. Then come the tool declarations, the formal descriptions of every action the model can ask the app to take, along with guides for any apps it has loaded. Worst of all was the work done within a single reply. When the Assistant handles a job, it might search, open a page, read a chat and search again, and every one of those rounds adds its result to the request for the next step. Nothing capped that, so a long job could keep growing its own request with nobody watching.

So that morning I gave each feature a working context, meaning the total amount of text the model is handed on each step, the part of its context window I'm willing to fill. Sessions got 64,000 tokens and the Assistant 128,000, and the budget covers everything a request carries, from the instructions and tools to the history and the reply's own tool rounds. The history now gets whatever room the rest leaves, after keeping a reserve for the answer.

## A deliberately rough count

To count tokens exactly you need a tokenizer, the model's own routine for chopping text into tokens, but I chose a rough estimate on purpose. It's the size of the text in bytes divided by four, which follows Google's own rule of thumb of four characters per token. I chose bytes rather than letters on purpose. English letters take one byte each, but many other scripts and emoji take two to four, so the estimate errs high for them, and erring high was the point. An estimate that rounds up keeps a request inside the budget, while one that rounds down would let requests slip past the very ceiling I was trying to hold.

The same estimate lives in two places, on the server for sessions and in the app for the Assistant, because the Assistant builds its requests on the phone. Both follow the same discipline before every model turn. If the request is over budget, it's trimmed back. Sessions drop the oldest history first, a line at a time, then shorten the results of the run's earlier rounds, while the Assistant shortens earlier tool results first and then drops its oldest turns. Neither ever touches the question being answered or the newest round of work.

I kept one part deliberately tiny. Sessions have a guard, a small check that decides whether the AI should speak up at all, and because it runs every few seconds, it only ever looks at the last 16 lines. Anything that runs that often has to stay small, whatever the budget allows.

The ceilings also gave me an honest worst case. At full context, at Gemini Flash's 2026 prices, a session turn costs about 5 cents and an Assistant turn about 10. Those figures were what I wanted written down, because each one is the price of the biggest single step the feature is allowed to take.

## Where trimming the oldest went wrong

That said, the budget had a side effect I didn't see until later in November, and it came from the very thing that made it feel safe. Google charges far less for the start of a request when it's identical to a recent one, because it can serve that part from its cache, but the moment anything near the start changes, everything after it is billed at full price. Trimming from the oldest end keeps the newest turns, which is right, but it also means the start of the request moves.

Sessions were hit first. Their history was filled from the newest line backwards, so in a long session the request began one line later with every line anyone said, and a new answer never shared its opening with the last. On 26 November I changed that so the starting point holds steady from answer to answer while everything since it still fits, and when it no longer fits, it jumps forward far enough to leave a quarter of the budget spare. That way it moves rarely, and by a lot, instead of a little every time.

The Assistant had the same problem on a bigger scale. By 30 November its chats were about three quarters of the whole AI bill, and a long conversation could send up to about 90,000 tokens of itself with every question. Once a chat outgrew its budget, its start slid forward by one turn per question, so Google billed the entire history at full price each time. The 128,000 ceiling had held the whole time, and it had still let each question cost far more than it needed to.

So I brought the Assistant's opening window down. Each request now starts with at most 24,000 tokens of the newest turns, always beginning on a question, and that starting point holds while everything from it fits, then jumps forward with a quarter to spare, just as sessions do. A line at the start tells the model that older parts aren't shown, and the recall tool it already had for long tool results can now search those earlier turns too, so nothing is really lost.

The token budgets stayed exactly as I set them on 12 November, 64,000 and 128,000, counted roughly and always rounding up. What changed is that the start of each request now holds still while the end keeps moving.
