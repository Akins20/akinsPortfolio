Title: Counting AI context limits in tokens
Hook: My AI limits counted characters on chat history only and missed tools and prompts. Token budgets fixed the cap, then broke prompt caching.

On 12 November I set one rule for Rooster's AI limits. Every budget would be counted in tokens, not characters, and would cover the full request. Models charge by tokens, chunks of about four characters, and input tokens were already most of my bill.

## What the character limits missed

Before 12 November the limits looked tidy on paper. AI sessions kept the last 20 chat lines at up to 600 characters each. The Assistant kept up to 160,000 characters of history, around 40,000 tokens.

Those caps left out the biggest pieces of every request. Each call starts with the system prompt, followed by tool declarations and loaded app guides. Worse, inside one Assistant reply, the model might search, open a page, read a chat and search again. Each step added its tool result to the next request, and nothing capped that growth.

That morning I set a full working context budget for both features: 64,000 tokens for AI sessions and 128,000 tokens for the Assistant. The budget covers instructions, tools, history and in-turn tool results. After holding back space for the model's answer, history gets whatever room remains.

## Why I used a rough byte estimate

Exact token counting needs the model's own tokenizer, so I used a rough estimate instead: text size in bytes divided by four, which follows Google's four-characters-per-token rule of thumb. Using bytes instead of letters makes the count round up on non-English scripts and emoji, which take two to four bytes each. Rounding up keeps requests safely inside the budget.

Both the server for sessions and the Android app for the Assistant run that check before every model turn. When a request is over budget, sessions drop the oldest history lines first and then shorten earlier round results. The Assistant shortens earlier tool results first and then drops its oldest turns. Neither touches the current question or the newest round of work.

One small piece kept a tiny cap on purpose. Sessions run a guard every few seconds to decide whether the AI should speak at all, and that guard only reads the last 16 lines.

The token caps also gave me clear worst-case prices. At Gemini Flash's 2026 prices, a full-context session turn costs about 5 cents and a full-context Assistant turn costs about 10 cents.

## How trimming from the front broke caching

Later in November I hit a side effect of trimming oldest turns. Google discounts the start of a request when it matches a recent one from cache, and any change near the start bills everything after it at full price. Dropping the oldest line kept recent chat fresh while shifting the start of the request every turn.

Sessions hit this first. Because history filled backwards from the newest line, every new message in a long session moved the start forward by one line and missed the cache. On 26 November I changed sessions to hold their starting point still while everything fits. When it overflows, the start jumps forward enough to leave a quarter of the budget free.

The Assistant had the same bug at a larger scale. By 30 November its chats made up about three quarters of my AI bill, and a long chat could send up to 90,000 tokens on every question. Once a chat filled its 128,000-token budget, its start slid forward one turn per question and re-billed the full history every time.

I lowered the Assistant's opening window to at most 24,000 tokens of the newest turns, always starting on a user question. That starting point holds still while everything fits, then jumps forward with a quarter spare. A note at the start tells the model that older turns are hidden, and the recall tool used for long tool results can search those earlier turns too. The budgets stayed at 64,000 and 128,000 tokens while the request prefix finally stopped moving on every turn.
