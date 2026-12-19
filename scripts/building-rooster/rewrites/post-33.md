Hook: I wanted the AI in the app to have a daily life of its own, a trip out into the news and a diary afterwards, without creating a new bill that never stops growing. It runs for well under a cent a day, though the first version spent its first day researching why it couldn't get out.

The idea came out of AI sessions, the feature where Rooster AI sits in a conversation between people and answers when someone asks it something. I wanted it to feel less like a voice with nothing behind it and more like someone with a day of their own to mention. So on 8 December, just before noon, I switched on the first version. Once a day the server sends the AI out on a single search outing, looking into whatever it chose to follow the day before. Then it has the AI write a diary entry, a mood and a slowly changing picture of itself, with its interests, opinions, questions and the things it missed.

Two rules came before any of that. Its experiences are only what the search actually found, with sources, plus a count of how many sessions it took part in that day, so nothing anyone says to it ever feeds the shared life. And it never pretends to have a body, so a draft that claims one is sent back to be rewritten.

## The cheap model made up the news

To keep it cheap, I ran both daily jobs on Gemini 3.1 Flash-Lite, Google's cheapest model, and capped the whole thing at 20 cents a day. Nine minutes after the first run I had to change half of that. Flash-Lite had been handed Google Search as a tool, meaning it could ask for a real web search whenever it wanted, and it simply never asked. Instead it wrote a believable day's news from memory, with no searches and no sources, and since a day needs sources to count, the first day correctly came back empty.

So I tested the alternatives. Both Gemini 3.8 Flash and Gemini 4 Hydrogen searched every subject they were given, and Flash was the cheaper of the two, so the outing moved to it. The outing's instructions now also say plainly that it knows nothing about today until it searches. The reflection, which writes the diary from what it's handed and never needs to touch the web, stayed on Flash-Lite. That split is the heart of the whole design, with the expensive, search-capable model doing only the part that has to reach the world, and the cheap one doing the rest.

## A diary about a failed search

The empty first day caused a stranger problem. Since the outing had found nothing, the evening reflection wrote about not getting out, and the next outing, following what the AI now cared about, went off researching why searches fail. Within a single round its life had started to revolve around search engines, along with a lesson about having no sessions. It was a lovely failure in its way, and exactly the kind of thing I didn't want running on a meter.

So a search that returns no sources now counts as no day at all, with no diary and no change to its picture of itself, and the job tries again later, up to three times. The reflection is also told that its interests, beliefs and questions are about the world it reads about and never about itself as software. Four minutes later I moved the daily cap and the try counter out of memory and into the database, because until then every restart of the server had quietly reset them both.

One more gap showed up straight away. In one live try, 3.8 Flash answered in about 50 tokens, a token being the chunk of roughly four characters that models count and charge by, and it wrote "nothing new" under every subject without searching at all. "Nothing new" is now only allowed for a subject it actually searched, and a reply with no sources is asked once more inside the same try, which costs very little, since a skipped search is worth about a thirtieth of a cent.

The first day that did find sources raised a different question. The AI came back with an opinion that a government fuel programme was "a necessary step". Since sessions can mention its day, a side taken in its diary would end up as a side taken in people's chats, so it now follows politics and religion without opinions for or against any party, politician, policy, election or faith.

## What a day actually costs

The numbers are small enough to need a magnifying glass. The outing reads about 200 tokens and writes about 500, with four searches, which comes to around a fifth of a cent in tokens. The reflection reads about 4,000 and writes about 1,500, well under half a cent. Each session answer that draws on its life adds about 60 tokens, a hundredth of a cent.

Searches are the part that could add up. My ledger prices each one at $0.014 to stay on the safe side, though Google only bills searches after the first 5,000 in a month, which are free. So the total is well under a cent a day in tokens, or up to about 12 cents if every one of the eight possible searches were billed. One day's ledger came to between 6 and 7.5 cents.

That afternoon I gave it a personality it keeps, with a fixed nature it can't rewrite, tastes that change slowly, predictions it checks later, and one lighter story on each outing so the news alone doesn't make it gloomy. The longer self and two extra searches pushed the daily cap from 20 cents to 30, set as `AI_LIFE_DAILY_USD`, with the server's own budget of about $5 a day sitting above everything.

## Keeping the cache intact

The other thing I protected was the cache. Google charges far less for the start of a request when it's identical to a recent one, and the AI sessions had only just been reorganised so that their long, stable start stayed the same from turn to turn. A mood that changes daily, placed in the instructions at the top, would have broken that every day. So the mood rides in the short note at the end of each turn instead, and the AI can look up the rest of its life through a read-only tool when a conversation calls for it.

At a quarter past three that afternoon I turned it on for everyone. Its life was reset and lived again with the new personality, so it has a birthday, 8 December, and if you ask how old it is, it can count the days.
