Hook: I put a much cheaper AI provider in front of Gemini and had the server translate between them, so the app never had to know. Within the hour, a review found that the cheap side was quietly swallowing a whole class of requests.

All of it happened on 9 November, in a little under an hour. At 14:41 I committed the first version, six minutes later I changed who it was allowed to answer, at 15:29 I fixed what a review had found, and ten minutes after that I rewrote the consent screens. Reading those four commits back now, the order says a lot about what this kind of saving costs once you take honesty seriously.

## Two providers, one language

The idea was simple enough. Most of the AI work in the app is plain text, like a reply suggestion, a translation, a chat title or a routine summary, and that work doesn't need Google's most capable models. A low-cost provider that promises not to train on what it's sent could answer a lot of it for far less, while Gemini stayed behind it as the fallback and kept everything it alone could do.

The difficulty was that the two speak different dialects. Every AI service has an API, which is the agreed shape of a request and an answer, a bit like a form with fixed boxes, and the cheap provider uses the shape OpenAI made popular while the whole app is built around Gemini's. I didn't want to touch the app at all, because every copy already in people's hands would have needed an update. So the server does the translating. When a text-only request in Gemini's shape arrives, it's rewritten into the other format, sent to the cheap provider, and the answer is turned back into Gemini's shape before it goes to the phone. That includes streaming, where the answer arrives word by word as it's written instead of all at once at the end, and the history the app stores stays purely in Gemini's format throughout.

Anything that isn't plain text stays on Google. That covers pictures, audio and files, Google Search, running code, speech and live voice calls, plus anything the translator doesn't recognise. Every request to the cheap provider also asks to be served only by companies that declare they don't collect the data and keep nothing once the answer is sent, which is what zero data retention means.

## Failing over before anyone notices

If the cheap side falters, the request goes to Google instead, and that switch happens before the first word reaches the phone, so the person never sees a half answer from one and the rest from the other. A refusal, a busy provider, 30 seconds with no words or an answer the translator can't make sense of all send the same request on to Google.

To stop a broken provider from adding a delay to every single request, there's also a circuit breaker, named after the switch in a fuse box that cuts the power when something's wrong. If the cheap side rejects the key or says the account is out of money, it's rested for 15 minutes. If it says it's too busy and gives a time to come back, that time is honoured, and three failures of any other kind rest it for 30 seconds. Either way it costs one failed try, not a slowdown on everything that follows.

## The review, and the requests that vanished

Then I had the work reviewed adversarially, meaning the reviewer's job was to break it rather than approve it, and it came back with eight findings. The serious one was about forced tool calls. Some features don't want a chatty answer at all. Smart replies, translation and adding something to your tasks all force the model to respond by filling in a specific structured form, which the app then reads, and that's what a forced call is.

The cheap provider sometimes ignored the form and answered in ordinary prose instead. My translator passed that along as a success, so the feature received nothing it could use and showed nothing, and Google was never even asked. Nothing broke loudly, the features just quietly did nothing.

There was a setting that looked like the cure, one that tells the provider to use only models able to honour every parameter in the request, so I tried it live. It made things worse, because the free model I was using doesn't declare support for forcing a tool at all, so with that setting on, every forced call was refused outright. I dropped the setting. Now an answer to a forced call must actually fill in the form, or the request goes to Google, and a streamed forced answer is held back until the form has arrived. The same review caught a stream that was cut off midway being treated as finished, and gave the cheap provider 25 seconds of the app's 60, so Google always has time left to answer.

## Honest before cheap

The six-minute change before the review mattered just as much to me. Every build up to 1.91.0 told people, in Settings and on the consent screen, that their messages went to Google Gemini. If those phones' requests had gone to another provider, the app would have been saying something untrue, so they stay on Google. Only builds from 1.92.0 onward, whose own screens describe the new arrangement, can use the cheap path.

I added two more gates for the same reason. The Assistant, the AI helper inside the app, is described as powered by Google Gemini, so it stays entirely on Google, chat titles included. The server's own background jobs, which run for people on all sorts of builds, use the cheap path only if I list them, and the list starts empty. Ten minutes after the review fixes, I also shortened the consent questions, so each one now says what is sent and that it goes to a third-party AI service, with the providers named in the privacy policy. A yes given when the question named only Google no longer counts for any feature whose text may now go elsewhere, so those features ask again.

The result is a cheap path that covers only simple chat and routine text, can't force a tool call, and can't touch search or anything that isn't text. The savings also wait for people to update, since nothing changes for anyone until a release carrying 1.92.0 reaches their phone. That said, where it applies it works. A chat request from a build carrying the new version went through the cheap provider in 1.6 seconds, where Google took 4.3, and it runs behind a feature switch I can turn off live, with the Assistant deliberately left out.
