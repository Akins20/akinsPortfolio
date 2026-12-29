Title: What happened when my Gemini key hit its spending cap
Hook: On 23 October my Gemini key hit its monthly cap and stopped every AI feature. I built a key pool, handled 402 errors and later removed the free backup.

On 23 October every AI feature in Rooster stopped at the same time. The Assistant, automatic captions and scheduled routines all called Google's Gemini models with one API key. Google lets you put a monthly spending cap on that account so a bug cannot empty your bank. Once the app hit that cap, Google refused every request.

## A pool of keys with cooldowns

That day I built a key pool for my server's gateway and background jobs. I added a second key on Google's free tier to step in when the main key ran out. Every call tried the main key first. If that key was spent, the server sent the request again on the next key so the app never saw an error.

Each kind of refusal put a key to rest for a different time before the pool tried it again. A rate limit, too many requests in a short burst, rested a key for one minute. A daily quota cap rested it for an hour. A spending cap or a refused key rested it for 15 minutes, after which the pool tried the main key again.

Reading Google's errors took care. Error 429 means too many requests, yet Google also returns 429 with a vague free-tier message asking you to check plan and billing details. The pool only treats an error as a spending cap when the message literally says "spending cap". Vaguer 429 replies take the shorter rests.

## The 402 error the pool missed

Six days later, on 29 October, I hit a new error. I had moved the account onto prepaid credit, where you top up in advance and spend it down. When that credit ran dry, Google returned HTTP 402 saying prepayment credits were depleted.

My pool only knew about 429, 401 and 403 for rate limits, bad keys and refused keys. It did not treat 402 as a spent key, so it let 17 requests fail outright before I noticed. I updated the pool to rest the main key for 15 minutes on a 402, just like a spending cap, and return once the balance was topped up.

## Removing the free backup key

On 2 November I removed the free backup key on purpose. Reading Google's terms showed two problems. Unpaid keys are not allowed in an app offered to people in the UK. On an unpaid key, Google may also use request text to improve its products, with human reviewers reading some of it. Because Rooster sends users' messages, routing them through a free key on a bad day broke what my privacy policy promised.

The pool became a pool of one. When the paid key runs out of quota or credit, AI stops and no user text moves to a free tier. On 2 November I also added a hard daily budget of about $5 in the server's spend ledger. Once spending reaches $5, calls to Google stop until midnight UTC.

On 15 November my prepaid credit ran out again, and AI failed for a day and a half with a generic error until a tester told me the Assistant was broken. Since then, Google's 402 maps to "unavailable", which every released build shows as "Rooster AI isn't available right now". When the last key runs out of credit or quota, the server also alerts me by email and in the app at most once every six hours.

## Cheaper Google pricing tiers

While working near these caps, I looked into Google's cheaper billing options. The Batch API is half price and can take up to 24 hours to reply, which rules out anything a user waits on. Flex inference is also half price and replies in one to fifteen minutes, though Google may drop it under load. That fits server background routines and not live chat.

The third option was implicit caching on Gemini 2.5 models and newer. When the start of a request matches a recent one, Google charges much less for that prefix. Keeping request prefixes stable became the core of my cost work in November.
