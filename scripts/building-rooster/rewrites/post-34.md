Title: Counting AI context limits in tokens
Hook: My AI limits counted characters on chat history only and missed tools and prompts. Token budgets fixed the cap, then broke prompt caching.

On 12 November I set one rule for Rooster's AI limits. Every budget is counted in tokens and covers the full request. Models charge by tokens, chunks of about four characters, and input tokens were already most of my bill.

## What the character limits missed

Before 12 November the limits were counted in characters. AI sessions kept the last 20 chat lines at up to 600 characters each. The Assistant kept up to 160,000 characters of history, around 40,000 tokens.

Most of a request was not counted at all. Each call starts with the system prompt, the list of tools and the guides for the apps in use. While it works on one reply, the Assistant may also search, open a page, read a chat and search again. The result of every step is added to the next request, and there was no limit on that.

That morning I gave both features a budget for the whole request, 64,000 tokens for AI sessions and 128,000 for the Assistant. Instructions, tools and tool results are counted first, some room is kept for the answer, and the chat history gets what is left.

## Why I used a rough byte estimate

An exact count needs the model's own tokenizer. I divide the size of the text in bytes by four, because Google says a token is about four characters. Emoji and many scripts take two to four bytes per character, so their count comes out too high. That is fine here, since the request then stays below the budget.

Both the server for sessions and the Android app for the Assistant run that check before every model turn. A session that is over budget loses its oldest lines, and if that is not enough, the results of earlier steps are shortened. The Assistant does it the other way round and shortens tool results before it drops old turns. The current question and the newest step are never cut.

Sessions also have a small check that runs every few seconds and decides whether the AI should speak at all. It still reads only the last 16 lines.

With a fixed budget I can work out the highest price of a request. At Gemini Flash's 2026 prices, a full-context session turn costs about 5 cents and a full-context Assistant turn costs about 10 cents.

## How trimming from the front broke caching

Later in November I found that this trimming cost money. If a request starts the same way as a recent one, Google charges much less for that part, and everything after the first difference is billed in full. Each time the oldest line was dropped, the start of the request changed.

I noticed it in sessions first. In a long one, every new message pushed out an old line, so no request could use the cache. Since 26 November the history keeps the same first line for as long as everything fits. When it no longer does, enough lines go at once to leave a quarter of the budget free.

In the Assistant it cost much more. By 30 November its chats were about three quarters of my AI bill, and a long chat could send up to 90,000 tokens with every question. Once a chat had filled its budget, one old turn was dropped per question, so Google billed the full history each time.

The Assistant now gets at most 24,000 tokens of the newest turns, always starting with a question from the user, and its history is cut in the same large steps. A note at the start tells the model that older turns are hidden. It can search them with the recall tool, which I had built for long tool results. The budgets are still 64,000 and 128,000 tokens.
