Title: What a voice call with Gemini Live costs per minute
Hook: The first minute cost about 2.4 cents and the tenth 13 to 14, because every answer bills the conversation again. I set limits on the server.

I had about $5 a day for all the AI in Rooster, and the chat assistant was already using part of it. Before I drew any screen for voice calls with the AI, I wanted to know what such a call costs. On 6 November I ran a test call against Google's Gemini Live model. The first minute cost about 2.4 cents. In the tenth minute, with the same amount of speech, it was between 13 and 14 cents.

## The test

I wrote two small programs. One runs on my server and sits between the phone and Google. It holds the connection to Gemini Live, so my Google key is never on a phone, and the server decides which settings the model gets.

The other one plays the caller. It sent recorded speech to the server at normal speaking speed and asked a question about every 9 seconds. The call lasted about 10 minutes and had 66 turns.

The test ran a long way from the server, and the replies still came quickly. Half of them started within 0.60 seconds of the question and nine in ten within 0.77. The slowest took 1.03 seconds.

The bill was about $0.39 after five minutes and about $1.05 after ten. With no limit on the conversation's length, a session reached about $1.39.

## Why the tenth minute costs more

Gemini Live charges by the token, which for sound is a very short slice of audio. In my test, speech used about 20 tokens a second whether it was mine or the AI's, and producing the AI's voice added about 26 a second. Each turn also had about 24 tokens of text.

For every answer the model goes through the whole conversation again, and Google bills all of it. When the model gives its sixtieth answer, I also pay for the fifty-nine turns before it.

{{diagram}}

Gemini Live has a setting called a sliding window that makes it forget the oldest part once the conversation passes a certain size. I had it start at 6,000 tokens and cut back to 3,000, which is the last two to four minutes of talk. The cost per minute then climbs, drops after each cut and climbs again. Google counts differently from me, by a factor of about 1.6, so in its figures the cuts came at around 9,650 tokens and went down to about 4,600.

## Limits on the server

Google does not bill silence. I had left gaps of 20 seconds in the test and they cost nothing, so the phone can keep its microphone open as it does on any call. It also turned out that a few short calls are cheaper than one long one, since each call starts with an empty conversation.

A 10-minute call costs about $1, so $5 a day pays for about five of them if nobody uses the chat assistant.

Whoever holds the phone can get around a limit that exists only in the app. The server therefore counts each person's minutes per day and per week, adds up the cost from Google's own usage figures, and ends the call when a limit is reached. Half an hour after the first version I added a maximum of $2 a day for each person. I also changed the off switch on the server so that it ends calls already in progress.

For direct calls with the AI I turned the sliding window off again the same day. An assistant that forgets what you said three minutes ago feels broken, so I accepted that a long call can cost about $1.39.

By 17 November I had figures from real use. After the first minute, a call cost about 13 cents a minute. The weekly allowance was 10 minutes for direct calls and 5 for calls between people, and that had become my largest cost. I cut both to 3 minutes a week. Sixteen minutes later I made the limits editable on the running server, so the next change does not need a new release.
