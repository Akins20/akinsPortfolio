Title: Why switching to a waiting call ended both calls
Hook: The old call was still letting go of the microphone while the new one started. The new call now waits up to 3 seconds for that to finish.

Until late August, if someone called you while you were already on a call, Rooster rejected them unseen. Your phone gave no sign, and the caller saw a normal decline. On 24 August I built call waiting, and the hard part was switching cleanly between two calls.

## Holding a second call

A second incoming call now sits in one waiting slot outside the call engine. If a third call arrives while both slots are busy, it is declined automatically. You hear a short beep every 4 seconds on the active call's audio stream instead of a full ringtone. The notification sits on a silent channel, and a banner on the call screen offers Switch or Decline.

My server also sends a "busy" signal to the second caller so their screen reads "On another call…" instead of ringing with no clue. Five days earlier, on 19 August, I had already tagged every ring with its call ID. Two rings could then sit side by side without ending one silencing the other.

## Why switching killed both calls

Starting a call claims two phone-wide resources. One is a foreground service that keeps the microphone active. The other is Android's call audio mode for earpiece routing and echo cancellation. Ending a call stops the service and leaves call audio mode.

Ending a call used to be fire-and-forget. When you switched to a waiting call, the new call started its service and entered call audio while the old call's teardown stopped the service and left call audio. Whichever finished last won. Sometimes the new call lost audio. Other times the old teardown killed the new call's foreground service and ended both calls.

## Waiting for teardown to finish

I split the end-call function into two parts so the next call can wait on cleanup. The first part runs fast under a lock, marks the call as ending and returns a deferred handle. The second part runs on a background worker in a fixed order: stop the foreground service, leave call audio and dispose of connections and video tracks. A final cleanup block settles the handle even if a step fails.

I then added an end-and-wait helper. The media setup code now checks for any teardown in flight and waits before starting a service or entering call audio. Accepting a waiting call clears the waiting slot, ends the current call, waits for teardown to finish and then accepts the waiting call. The same guard also covers hanging up and starting a new call right away.

To keep a slow teardown from stalling a call forever, I capped the wait at 3 seconds. In the worst case, audio on the switched call starts up to 3 seconds late. That is far better than two calls fighting over one microphone.

## Testing limits and the iPhone port

I checked normal setup and teardown on a real phone with no fatal errors. A full three-person switch stayed unverified because one emulator plus a second caller faked with raw server requests could not act as three real call endpoints.

When I rewrote the call engine in shared code for iPhone in December, the deferred handle and 3-second wait came with it. The next day I found that the iPhone engine held waiting calls and played the beep without showing the banner. I added the same Decline and Switch banner Android uses.
