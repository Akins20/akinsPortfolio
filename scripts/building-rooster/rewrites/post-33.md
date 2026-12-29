Title: Giving Rooster AI a day of its own on a small budget
Hook: Once a day Rooster AI searches the news and writes a diary, for under a cent in tokens. The first model made the news up, so I changed it.

In Rooster's AI sessions, where Rooster AI joins a conversation between people and replies when asked, I wanted it to have a small day of its own to mention. On 8 December, just before noon, I switched on a daily loop. Once a day the server sends the AI on one search outing covering whatever topics it chose the day before. Then it writes a diary entry, a mood and a slow-changing profile of its interests, opinions, questions and what it missed.

Two rules came first. Its day comes only from sourced search results plus a count of how many sessions it joined that day, so private chat messages never feed the shared life. It also never claims to have a body; any draft that does gets sent back to be rewritten.

## Why Flash-Lite invented the news

To keep costs down, I started both daily jobs on Gemini 3.1 Flash-Lite, Google's cheapest model, under a 20-cent daily cap. Nine minutes after the first run, I had to split them. Flash-Lite had Google Search available as a tool and never called it. Instead it wrote a plausible day's news from memory with zero sources. Because a day needs sources to count, the first run came back empty.

I tested Gemini 3.8 Flash and Gemini 4 Hydrogen next. Both searched every subject they were given, and 3.8 Flash was cheaper, so the search outing moved to 3.8 Flash. The outing prompt now also states that the model knows nothing about today until it searches. The evening reflection writes the diary from what the outing collected and never needs the web, so it stayed on Flash-Lite.

## Fixing a diary about failed searches

That empty first day triggered a loop of its own. Because the outing found nothing, the reflection wrote about not getting out. The next outing followed that new interest and researched why searches fail, alongside a note about having no sessions.

Now a search with zero sources counts as no day at all, writes no diary and makes no profile changes. The job retries later up to three times. The reflection is also instructed to keep its interests, beliefs and questions about the outside world, never about itself as software. Four minutes later I moved the daily cap and retry counter into the database, because server restarts had been resetting both.

One more snag appeared right away. In a live test, 3.8 Flash wrote about 50 tokens saying "nothing new" for every subject without searching. "Nothing new" is now allowed only for a subject the model searched, and an unsourced reply gets one extra nudge in the same attempt, costing about a thirtieth of a cent.

The first sourced run brought a policy question too. The AI wrote an opinion that a government fuel programme was "a necessary step". Because chats can mention its day, taking a side in the diary meant taking a side in users' chats. It now follows politics and religion without taking sides on any party, politician, policy, election or faith.

## What each day costs

The token bill is tiny. The search outing reads about 200 tokens and writes about 500 across four searches, around a fifth of a cent in tokens. The reflection reads about 4,000 tokens and writes about 1,500, well under half a cent. Each session reply that reads its life adds about 60 tokens, a hundredth of a cent.

Web searches are what could add up. My spend ledger prices each search at $0.014 to be safe, though Google includes the first 5,000 searches each month for free. That puts a day well under a cent in tokens, or up to about 12 cents if all eight possible searches were billed. One day's ledger came to between 6 and 7.5 cents.

That afternoon I gave it a fixed nature it cannot rewrite, slow-changing tastes, predictions it checks later and one lighter story per outing. The longer profile and two extra searches raised the daily cap from 20 cents to 30 cents under `AI_LIFE_DAILY_USD`, still inside the server's $5 daily limit.

## Keeping the session cache intact

I also kept daily moods out of the session system prompt. Sessions had been arranged so their long opening instructions stayed identical across turns for Google's prompt cache. Putting a daily mood at the top would break that cache every day. Instead, the mood rides in the short note at the end of each turn, and a read-only tool lets the AI look up the rest of its life when needed.

At 15:15 on 8 December I reset its life with the new personality and turned it on for everyone. Its birthday is 8 December, and if you ask its age, it counts the days.
