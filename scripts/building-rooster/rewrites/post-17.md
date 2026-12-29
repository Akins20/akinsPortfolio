Title: Why hanging up a call closed the app
Hook: Ending a call made my own code call itself until Android stopped the app. Answering a video call failed because of a missing camera permission.

On 16 July I finished Rooster's first WebRTC calling client on `stream-webrtc-android` version 1.3.8. With only one phone on my desk, I could only test the outgoing "Calling" screen. On 17 July I placed real calls with a friend. Audio worked smoothly until someone hung up, when the app vanished with no crash dialog and no stack trace. Video calls killed the caller's app the instant the call connected.

## Finding the cause

I ran a six-part adversarial review on the build and added logging to the call engine. Watching Android logs while hanging up printed `REENTRANT end() enter depth=2`, then 3, 4, 5 and 6 until the memory for nested calls ran out and Android killed the process.

Closing WebRTC's `PeerConnection`, the object holding the link to the other phone, fires a `CLOSED` callback right away on WebRTC's signalling thread before `close()` even returns. My engine treated `CLOSED` as a sign that the call had ended and only marked the call idle at the very last step. Ending a call called `close()`, which fired `CLOSED`, which called `end()` again forever. Calling `close()` or stopping the camera inside WebRTC callbacks also risked deadlocks because both wait on WebRTC's own threads.

The video-connect crash started on the answering phone. Answering asked for no microphone or camera permissions before starting a foreground service, the persistent-notification component that keeps audio and camera alive when you switch apps. On Android 14 and later, for an app built for Android 16 as mine is, declaring camera access on a foreground service without permission ends the process at once. The answering phone crashed, the server told the caller the call had ended, and the caller fell straight into the hang-up teardown loop.

The review found three more bugs underneath. Dismissing a permission dialog returned an empty list where my "every permission granted" check returned true. ICE candidates, the network route addresses WebRTC exchanges, were dropped if they arrived before the other phone's call description. Call state was also copied from three threads at once and lost updates, so a late "connected" event could bring back a dead call screen.

## Five teardown rules

Less than a day after the first client, I committed five rules into the call engine. First, acquire a lock and mark the call idle before touching any native WebRTC object. Second, ignore `CLOSED` callbacks, because they only echo local teardown, and act on `FAILED` for real link errors. Third, tear everything down on a background worker in one fixed order: camera first, then the connection, then media sources.

Fourth, detach every video view before destroying its stream. Fifth, tag each call with a counter so slow setup work for an ended call notices it is out of date and cleans up. Answering now asks for permissions first. The foreground service declares only permissions it holds and refuses to start instead of crashing.

Twenty minutes later I fixed two server bugs. The server had fetched TURN relay credentials, used when phones cannot connect directly, only after telling the other phone to go ahead. Call signalling messages also ran over a best-effort path that dropped them whenever a queue filled up.

{{screenshot}}

That afternoon, once 1:1 video calls stayed up, I started group calls. A review caught a related deadlock where a lock stayed held while calling into WebRTC on a path waiting for the same lock.

## How the rules held up

I wrote the five rules into a post-mortem required before anyone touches the call engine. That left extra locking and ordered teardown on the hottest path in the app. In November I added dropped-connection recovery so `FAILED` retries before ending a call. In December I rewrote the engine in shared code for the iPhone port and kept the guard that ignores `CLOSED`.
