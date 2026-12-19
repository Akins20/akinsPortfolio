Hook: For months I thought of the AI bill as one message, one model call. The features had quietly outgrown that idea, and nothing on the server actually capped what a single account could spend.

The first warning didn't come from a dashboard. In late October the credits on my Google AI account ran out, and nothing told me, so I only found out when Status updates stopped being checked by the AI that screens them for safety. The AI features all ran on Gemini, Google's model, and I had no way of seeing what they were spending until the money was already gone.

## The meter I didn't have

So on 2 November I built the thing I should have had from the start, which was a spend meter. Every time the server asks Google's model for something, the answer comes back with a small block called `usageMetadata`, which says how many tokens went in and how many came out. A token is roughly a chunk of a word, and it's the unit AI providers charge by, a little like paying for electricity by the kilowatt-hour. From then on every call wrote those counts into a ledger, priced at Google's list price for that model and tagged with what it was for. Once a day's budget of $5 was spent nothing more went to Google until midnight UTC. I'd get an email and a push notification at 80 and at 100 percent, and scheduled jobs would wait for the next day rather than fail.

That meter is what showed me how wrong my mental model was. I'd been thinking of the assistant's cost as roughly one model call per message you send, so counting messages felt like a fair way to keep the bill in check. But the features had grown far too capable for that to hold.

## Eighty steps behind one reply

Take a single reply from the assistant. When you ask it to do something involved, it doesn't answer in one go. It works in steps, and each step is a separate call to the model that decides what to do next, such as searching the web or reading a page, and then looks at the result. Early on a reply could take up to 12 of those steps. By now it could take 80, all inside a 5-minute limit, and every one of them was a full model call that sent the conversation so far.

Browser tasks were bigger again. When the assistant drives a web page for you, it could run 400 steps in 10-minute stretches, two tasks at once, and every step was charged to the assistant's budget. The worst leak, though, was in routines and watches, which are jobs you set up to run on a schedule, such as checking a page every hour and telling you when something changes. They weren't metered at all, and the shortest gap allowed between runs was 10 minutes. One hourly watch works out to roughly 720 model calls a month, each of them grounded with a web search, all from a single setting someone might have forgotten they'd made.

In other words, counting messages told me almost nothing. A person who sent three messages a day and had two watches running could cost far more than someone who chatted with the assistant all afternoon.

## Turning the dials down without a release

The urgent part didn't need a new version of the app at all, which was a relief. Most of the limits lived in environment settings on the server, the configuration values a program reads when it starts, so I could change them in place. Assistant requests per account per day went from 1,500 down to 400, and the budget for the smaller helper calls went from 3,000 to 600. Deep research went from 30 a day to 10, and the shortest gap between routine runs went from 10 minutes to 12 hours. On top of the daily meter I added a monthly fair-use ceiling in dollars, a hard upper limit that the server enforces whatever the counts say.

The idea behind all of it was to meter cost where it's actually incurred, in tokens and storage, rather than where it's easy to count. The same thinking kept spreading. On 6 November, when I connected the assistant to live voice calls, each person got a ceiling of $2 a day for AI calls. A full week's allowance used in one sitting cost about $1 and the $5 daily budget was shared with everything else. On 17 November I measured live AI voice at about 13 cents a minute, which made it the biggest single cost on the service, so I cut the weekly AI call minutes each person gets from 10 to 3. The same afternoon I made these limits changeable on the server while it runs, so the next adjustment wouldn't even need a restart.

## What the numbers said once I could see them

Then the real numbers arrived, and they were small in a way that was oddly reassuring. At the tiny scale of the early weeks AI spend had been about $0.05 a month. Across November 2026 it came to $19.34 for the 12 people who used the AI features, which is roughly $0.40 per person, and about 90 percent of that was the assistant.

The ledger also showed me where inside the assistant the money went, and it wasn't where I'd have guessed. On 26 November I found that the assistant accounted for 99 percent of all input tokens, at 36,000 to 46,000 tokens per call. Only 60 percent of that input was being served from Google's cache, which is a store of recently sent text that the provider charges far less for when you send it again. The cause was my own instructions to the model, which included details that changed from step to step and forced every step to pay full price for everything after them. Moving those details out of the instructions was a small change, and it went straight at the biggest line on the bill.

Looking back, the change that mattered most wasn't any single limit. It was moving the decision about when an account has had enough from the app to the server, where every cent is counted at the moment it's spent. The phone can show you a friendly message about it, but the ledger is what says no, and it keeps a line for every one of those eighty steps.
