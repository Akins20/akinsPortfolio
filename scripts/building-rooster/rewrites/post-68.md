Title: Limiting AI spend by what each reply costs
Hook: One assistant reply can take up to 80 model calls. A spend ledger on the server and lower limits now cap what each account can cost.

In late October the credits on my Google AI account ran out. I noticed when the AI check for Status updates stopped working. I had no figures for what Rooster's AI features were spending.

## The ledger

On 2 November I built a spend meter. Each reply from Gemini has a block called `usageMetadata` with the number of tokens, the text chunks Gemini bills by, sent and received. The server stores these counts in a ledger with the list price and the purpose of the call. Once the daily budget of $5 is spent, nothing goes to Google until midnight UTC. I get an email and a push notification at 80 and 100 percent, and scheduled jobs wait for the next day.

## What a message can cost

Until then I had assumed one model call per message. In practice the assistant works in steps. In each one it calls the model, does something such as a web search, and reads the result. At first a reply could have 12 steps. Later it could have 80 within 5 minutes, and each step sends the conversation again.

Browser tasks could run 400 steps in blocks of 10 minutes, two at a time.

Routines and watches, which are scheduled jobs, were not metered at all. The shortest gap between runs was 10 minutes. An hourly watch makes about 720 model calls a month, each with a web search.

So someone who sends three messages a day and has two watches can cost more than someone who talks to the assistant all afternoon.

## New limits

Most limits are settings on the server, so I changed them without an app release. Assistant requests per account per day went from 1,500 to 400. Smaller helper calls went from 3,000 to 600, and deep research from 30 a day to 10. The gap between routine runs went from 10 minutes to 12 hours. I also added a monthly limit in dollars per account.

On 6 November I connected the assistant to live voice calls, with a limit of $2 per person per day. A full week's allowance used at once cost about $1.

On 17 November I measured live voice at about 13 cents a minute, the highest single cost in the service. I reduced the weekly minutes from 10 to 3. Since that afternoon I have been able to change these limits while the server is running.

## The figures

In the first weeks AI cost about $0.05 a month. In November 2026 it was $19.34 for the 12 people who used AI features, and about 90 percent of that was the assistant. A person cost roughly $0.40.

On 26 November I looked at the assistant more closely. It used 99 percent of all input tokens, with 36,000 to 46,000 per call. Only 60 percent of the input came from Google's cache, which is much cheaper. My instructions to the model contained details that changed at each step, and everything after a change is charged in full. I moved those details out of the instructions.

The server checks the ledger to decide when an account has reached its limit, and the app shows a message when it happens.
