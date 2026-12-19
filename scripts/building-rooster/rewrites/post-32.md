Hook: On 23 October my main Gemini key hit its monthly spending cap and every AI feature in the app failed at once. Over the next three weeks I built a pool of keys, watched it miss an error it didn't know, and then took its backup away on purpose.

The first sign was everything going dark together. The Assistant, the automatic captions and the scheduled routines all depend on Google's Gemini models, and all of them reach Google with the same API key, which is a long secret string that identifies my account and tells Google whom to bill. Google lets you set a monthly spending cap on that account so a runaway bug can't empty your bank, and on 23 October the app reached it. From then on every request was refused, so every AI feature failed in the same moment.

## A pool with one key resting at a time

The fix I built that day was a key pool, used by the server's gateway to Google and by its own background calls. I added a second key on Google's free tier, meant only for the moment the main one was spent. Every call now drew from the pool, main key first, and the instant a request hit a spent key, it was sent again on the next one, so the app never saw the failure.

A spent key doesn't stay spent forever, so each kind of refusal earned its own rest before the pool tried that key again. A rate limit, which is Google saying you've sent too many requests in a short burst, rested it for a minute. A daily quota, the cap on how much you can use in a day, rested it for an hour, while a spending cap or a refused key rested it for 15 minutes. After that, the pool went back to the main key by itself.

The fiddliest part was reading Google's error messages. Errors arrive with a number, and 429 means "too many requests", but Google uses that same 429 for a generic free-tier message that tells you to check your plan and billing details, which could mean almost anything. So the pool only treats an error as the spending cap when it literally says "spending cap", and lets the vaguer ones take the shorter rests.

## The 402 it didn't know

Six days later, on 29 October, a different error arrived. I had moved the Google account onto prepaid credit, where you top up in advance and spend it down, and when that balance ran dry, Google answered with a 402 saying the prepayment credits were depleted. The pool only knew about 429, 401 and 403, the numbers for too many requests, a bad key and a refused key, so it didn't recognise the 402 as a spent key at all. Instead of moving to the backup, it let each request fail outright, and 17 calls failed that day before I noticed. The fix was small, resting the main key for 15 minutes on a 402 just as it would on a spending cap, and returning to it once the balance was topped up.

## Taking the backup away

Then, on 2 November, I removed the backup key altogether, and it was the right call even though it made the app less resilient. When I read Google's terms properly, two things ruled it out. Unpaid keys aren't allowed in an app offered to people in the UK, and on an unpaid key Google may use what's sent to improve its products, with human reviewers reading some of it. Some of what the app sends is people's own messages, so routing those through the free key, even only on a bad day, would have put their words somewhere my privacy policy couldn't stand behind.

So the pool became a pool of one. When the paid key runs out of quota or money, AI simply stops, and nothing about anyone's messages moves anywhere new. On the same day I added the other half of the safety net, a hard daily budget of about $5 enforced by the server's own spend ledger. Once the day's AI spending reaches it, nothing more goes to Google until midnight UTC, which caps how much a bad day can ever cost.

As it turned out, stopping cleanly needed one more fix. On 15 November the prepaid credit ran out again, and every AI feature failed for a day and a half with a generic error, until a tester's note told me the Assistant didn't work at all. Since then, Google's 402 reaches the app as "unavailable", which every released build already words as "Rooster AI isn't available right now". The last key running out of money or quota also sends me an alert by email and in the app, at most once every six hours.

## Cheaper ways to pay

While I was living this close to the limits, I read up on Google's cheaper ways of buying the same work, and noted what each was good for. The Batch API takes a pile of requests at half price but can take up to 24 hours to answer, which rules it out for anything a person is waiting on. Flex inference is also half price and answers directly, though in one to fifteen minutes, and Google may shed it when it's busy, which makes it a good fit for background routines that run on the server and a poor one for chat.

The third was implicit caching, which is automatic on the 2.5 models and later. If the start of a request is the same as a recent one, Google charges far less for that repeated part, as long as the start stays stable. That one detail became the thread running through most of my cost work in November.

So the system now heals itself across most billing states, whether that's a rate limit, a daily quota, a spending cap or a 402. With the backup gone, though, the only real cure for an empty account is topping up the credit, and the $5 budget decides how much a bad day is allowed to cost before the AI goes quiet.
