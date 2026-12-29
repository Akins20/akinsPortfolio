Title: What a voice call with Gemini Live costs per minute
Hook: The first minute cost about 2.4 cents and the tenth 13 to 14, because every answer bills the conversation again. I set limits on the server.

My total AI budget for Rooster was around $5 a day, shared with chat AI. Before drawing any screen for live voice calls, I needed real per-minute cost numbers. On 6 November I ran a quick cost spike against Google's Gemini Live model. Minute one cost about 2.4 cents, while minute ten cost 13 to 14 cents for the same speech rate.

## Relay and probe setup

The spike had two parts. A Go relay on my server held an open WebSocket to Gemini Live so the Google key never lived on any phone and the server controlled the model's settings, passing only audio and tool results through. A probe program streamed recorded speech into the relay at real-time speed for roughly 10 minutes across 66 turns, with a question every 9 seconds.

Speed from a distant tester was better than I expected. First audio arrived between 0.52 and 0.84 seconds after a question ended, with a median of 0.60 seconds. Nine replies in ten arrived within 0.77 seconds, and the slowest took 1.03 seconds.

Spend climbed steeply. Five minutes cost about $0.39, ten minutes cost about $1.05, and an uncapped session reached roughly $1.39.

## Why cost rises with call length

Gemini Live bills by tokens, short slices of sound or pieces of words. Both the person's voice and the AI's voice input ran at about 20 tokens per second. AI audio output added about 26 tokens per second, plus about 24 text tokens per turn.

Every time the model answers, it re-reads the entire conversation so far and bills all of it again. Turn one pays only for turn one. Turn sixty pays for turn sixty plus the fifty-nine turns before it.

{{diagram}}

A sliding window tells Google to forget the oldest history once a threshold hits. I set it to trigger at 6,000 tokens and trim back to 3,000, roughly two to four minutes of talk, turning the climb into a sawtooth. Google's reported prompt size ran at about 1.6 times my trigger, so trims bit around 9,650 reported tokens and dropped to about 4,600.

## Limits on the server

Two findings kept the feature viable. Open-microphone silence was not billed, so the 20-second gaps in my test added zero cost and phones could stream continuously like a normal call. Several short calls also cost less than one long call because each starts empty. At about $1 for a 10-minute call, $5 a day covered around five such calls across all users alongside chat AI.

Because phone-side limits can be bypassed, the relay enforced per-user daily and weekly minute ledgers plus a spend ledger that priced Google's turn usage and ended sessions at the cap. Thirty minutes later I added a $2 daily cap per user on AI calls and wired the server kill switch to cut off active calls as well as new ones.

On direct 1:1 calls with the AI, I refused to trim context on 6 November because an assistant that forgets three minutes back feels broken. I removed the trigger for direct calls and accepted the worst case of about $1.39.

On 17 November, after real use at about 13 cents a minute past minute one, weekly allowances of 10 minutes for direct calls and 5 for peer calls had become my biggest cost. I cut both to 3 minutes a week. Sixteen minutes later I made those limits live-editable on the server with range checks and logging, so future changes need no deploy or restart.
