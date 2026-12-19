Hook: Switching to a second incoming call could tear down both calls at once. The new call was starting up over the same microphone that the old call was still in the middle of letting go.

Until late August, if someone rang you while you were already on a call, the app quietly turned them away. Your phone gave no sign, and the person calling simply got rejected, as if you'd pressed Decline without ever seeing them. On 24 August I replaced that with real call waiting, and the hard part wasn't the waiting at all but the switch.

## Making room for a second call

The waiting half was mostly about manners. A second call is now held off to one side in a single waiting slot, outside the call engine, the code that actually runs calls, and if a third call rings while both of those are busy, it's turned away automatically. You hear about the waiting call through a short beep that repeats every 4 seconds on the same audio stream as your call, rather than a full ringtone blasting over the person you're already talking to. The notification for it sits on a silent channel for the same reason, and a banner on the call screen offers to switch or decline.

The caller isn't left guessing either. My server passes them a small "busy" message, so their screen reads "On another call…" instead of ringing into nothing.

Some groundwork had gone in five days earlier, on 19 August, as part of a round of ring and teardown fixes. Each ring notification got tagged with its own call, so that two rings could exist side by side and ending one could no longer silence the other, which call waiting would depend on completely.

## Whichever lands last wins

Then came the switch, and that's where both calls died. Starting a call involves two pieces of setup that touch the whole phone. One is a foreground service, which is a part of the app Android lets keep running with a visible notification, and which is how a call holds on to the microphone. The other is putting the phone into call audio, the special mode that routes sound to the earpiece and cleans up echo.

Ending a call undoes both, by stopping the service and leaving call audio. When you switched calls, the new call started its service and entered call audio at the same moment the old call was stopping its service and leaving call audio, and nothing decided which went first. Whichever landed last won. Sometimes that left the new call with broken audio, and sometimes the old call's teardown stopped the service the new call had just started, so ending one call ended both.

In other words, I had two calls politely sharing one microphone with no agreement about who was holding it. Ending the old call had always been fire-and-forget, which was fine when nothing came after it, and the moment something did, fire-and-forget became fire-and-hope.

## Teardown you can wait for

The fix was to make ending a call something the next call could wait on. I split the function that ends a call into two parts. The first is a quick claim, taken under a lock, which marks the call as ending and hands out what programmers call a deferred, an IOU that says "this teardown will be finished at some point, and you can wait for that moment". The second part is a worker that does the real teardown in a fixed order, stopping the foreground service, leaving call audio and disposing of the connections and video tracks. It settles the IOU at the very end, in a block that runs even if something along the way fails.

On top of that there's a new way to end a call and wait for it, which waits for the worker to finish before returning. The important change sits in the code that sets up a call's microphone and camera, which now checks for any teardown still in flight and waits for it before starting the foreground service or entering call audio.

So accepting a waiting call now happens in a strict order. The app clears the waiting slot first, ends the current call and waits for its teardown to finish, and only then rings through and accepts the waiting one. The same wait also covers a quieter version of the race, which is hanging up and immediately starting a new call, where the old call might otherwise still be cleaning up underneath the new one.

## Three seconds of patience

That said, I didn't want a slow teardown to hold a call hostage. The wait is capped at 3 seconds, so in the worst case the call you switched to takes up to 3 seconds to start its sound, and after that it goes ahead regardless. I accepted that because it guarantees that only one call ever owns the microphone, and a short pause is a far better outcome than two calls fighting over the mic and both losing.

I re-checked it on a real phone with normal setup and teardown, and there were no fatal errors. The full scenario with three people stayed unverified, though, because a single emulator, which is a pretend phone running on my computer, plus a second caller faked by sending raw requests to my server, can't act as three real call endpoints at once. That gap shows up again and again in this project, since the real case with several endpoints is exactly the one a budget setup can't reach.

When I rewrote the call engine as shared code in December, so that the iPhone app could run the same one, the IOU and the 3-second wait came with it. The very next day I found that the iPhone's engine was holding the waiting call and playing the beep, but its call screen never showed the banner, so a second caller on an iPhone rang out unseen. It now shows the same banner Android does, with Decline and Switch.
