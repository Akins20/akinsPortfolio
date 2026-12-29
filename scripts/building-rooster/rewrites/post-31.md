Title: Sending plain-text AI requests to a cheaper provider
Hook: My server translates simple requests for a cheaper AI provider and falls back to Gemini. A review found requests that failed without any sign.

All of this work landed on 9 November in under an hour. The first commit went in at 14:41, a build-version gate six minutes later, adversarial review fixes at 15:29, and shorter consent screens ten minutes after that.

## Translating between two formats on the server

Most AI work in Rooster is plain text, like reply suggestions, translations, chat titles and routine summaries. A cheaper provider that does not train on user input can handle those turns for much less. Gemini stays behind it as the fallback and keeps everything only Google can do.

The cheaper provider used the OpenAI API format while Rooster speaks Gemini's format everywhere. To avoid forcing an app update, my server translates in the middle. Plain-text Gemini requests are rewritten into OpenAI format, sent upstream and translated back to Gemini format before reaching the phone, including word-by-word streaming. Stored chat history stays in Gemini format.

Non-text features stay on Google: images, audio, files, Google Search, running code, speech, live voice calls and any shape the translator does not recognise. Every request to the cheap provider also asks for zero data retention, so it runs only on hosts that declare they neither collect nor keep user data.

## Failover and a circuit breaker

If the cheap provider fails before the first word reaches the phone, the server retries on Google so nobody sees a split reply. A refusal, a busy response, 30 seconds without words or unparseable output all fall back to Google.

A circuit breaker stops a broken upstream from slowing every request. Rejecting the key or running out of credit rests the cheap provider for 15 minutes. A busy response with a retry time honours that time, and three failures of any other kind rest it for 30 seconds.

## The forced tool call bug

An adversarial review returned 8 findings, and the main one hit forced tool calls. Features like smart replies, translation and task creation force the model to answer with a structured tool form that the app reads.

The cheap provider sometimes ignored that form and replied in plain prose. My translator passed that prose along as success, so the feature got nothing it could use, showed nothing and never asked Google.

I tried a provider setting that requires models to honour every request parameter. That broke forced calls completely because the free model I used did not declare forced-tool support, so every call was refused. I dropped the setting and made the translator check that a forced call returned its tool payload. Otherwise it falls back to Google, and streamed forced calls wait until the payload arrives. The review also fixed cut-off streams treated as finished, and capped the cheap provider at 25 seconds of the app's 60-second limit so Google always has time left.

## Which app versions may use it

Six minutes after the first commit, I locked older builds out of the cheap path. Every build up to 1.91.0 told people in Settings and on consent screens that messages went to Google Gemini, so those builds stay on Google. Only builds from 1.92.0 onward, whose screens match the new routing, use the cheap path. Savings therefore wait for users to update.

The Assistant is described as powered by Google Gemini, so it stays on Google completely, chat titles included. Server background jobs use an allow-list that starts empty. Ten minutes after the review fixes, I updated consent screens to state third-party AI services with providers named in the privacy policy. Old Google-only consent no longer counts for switched features, so they ask again.

On a live 1.92.0 build, a simple chat turn took 1.6 seconds via the cheap provider versus 4.3 seconds on Google. The path sits behind a live feature switch and covers only simple chat and routine text without forced tool calls or search.
