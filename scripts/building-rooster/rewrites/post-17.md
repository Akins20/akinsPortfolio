Hook: My first calls between two real phones sounded great, right up until someone hung up and the whole app vanished without a word of explanation. Video was worse, because the caller's app died the instant the call connected.

On 16 July I finished the first version of calling, and the only thing I could actually prove that day was the outgoing half. The app could start a call, show the "Calling" screen and hang up again, but a fully connected call needed a second phone, and I didn't have one on my desk. Under the hood it used WebRTC, which is the technology most apps rely on to send live voice and video straight from one phone to another, in a ready-made Android build called stream-webrtc-android, version 1.3.8.

## The day it met a second phone

The next day I tested it on real phones with a friend, and the audio calls were already smooth, which made the rest more confusing. Hanging up killed the entire app, and a video call killed it the moment it connected. There was no crash dialog and no stack trace, which is the list of function calls an app normally prints when its own code falls over, so all I had was an app that had "just closed" and left nothing behind.

So I pointed a six-part adversarial review at the build I had shipped, with each part hunting for a different kind of fault, and added logging to the call engine, the code that sets up and tears down calls. Then I watched the phone's running log while I hung up. It printed `REENTRANT end() enter depth=2`, then 3, then 4, then 5, then 6, and it kept climbing. That meant my function for ending a call was calling itself over and over. Every call was stacking on top of the last, like plates on a pile, until the memory the underlying C++ code uses to keep track of those calls ran out and Android killed the process outright.

## One rule, learned the hard way

The cause was a single assumption I'd baked in. A call is held together by an object called a PeerConnection, which represents the link to the other phone, and when you close it, the library immediately reports that the connection is now CLOSED. It does that on its own signalling thread, a separate lane of work inside the library, and it does it before `close()` has even returned. My code treated CLOSED as a sign that the call was over and should be ended, and since I only marked the call as idle at the very last step, ending the call called `close()`, which reported CLOSED, which ended the call again, forever.

On top of that, `close()` and the function that stops the camera both wait on the library's own threads, which are the same threads that call back into my code. Calling them from inside one of those callbacks was a trap of its own, even without the loop.

That explained the hang-up, but it didn't explain why the caller, who had already granted the camera, died the moment a video call connected. The answer was on the other phone. When you answered a call, the app asked for no permissions at all, meaning the prompts Android shows before an app may use the microphone or camera. It then started a foreground service, which is a part of the app that Android lets keep running with a visible notification, and which is how a call holds the microphone and camera when you switch apps. That service announced it would use the camera without ever having been allowed to, and on Android 14 and later, for an app built for Android 16 as mine is, an error at that moment ends the whole process without appeal.

So the person answering crashed, the server noticed they were gone and told the caller the call had ended, and the caller then ran straight into the same endless loop. Two separate bugs were taking turns to finish each other's work.

The review turned up smaller faults hiding behind those two. When someone dismissed the permission dialog, Android handed back an empty list of answers, and my check that "every permission was granted" was quietly true for an empty list, so a dismissed dialog read as a yes. The phones were also throwing away some of the addresses they exchange while finding a route to each other, the small messages WebRTC calls ICE candidates, whenever one arrived before the other phone's description of the call. Meanwhile the state of the call was being copied from three threads at once and losing updates, so a late "connected" could bring a dead call screen back to life.

## Five rules for the hottest code in the app

By the time I committed the fix, less than a day after the first calling client, I had written five rules into the engine. Claim the call under a lock and mark it idle before touching anything in the native library. Never end a call on CLOSED, because that is only my own teardown echoing back, while FAILED is the real signal that something went wrong. Throw everything away on a background worker in a fixed order, the camera first, then the connection, then the pieces feeding it.

The last two were about leftovers. Every video view is detached from its stream before that stream is destroyed, and a counter numbers each call, so that slow setup work for a call that has already ended notices it's out of date and cleans up after itself. Answering now asks for permissions first, and the service only declares the kinds of access it actually holds, refusing to start rather than taking the app down with it.

Twenty minutes after that commit I found two more problems while I was still digging. The server fetched the credentials for TURN, a relay server that carries the call when two phones can't reach each other directly, only after telling the other side to go ahead. That meant an offer could reach a phone that wasn't ready for it. The messages that move a call forward were also being sent on a best-effort path that drops them when a queue is full, which doesn't degrade a call so much as strand it.

{{screenshot}}

That same afternoon, with 1:1 video finally confirmed working, I started on group calls, and a review of that work caught a lock held across a call into the library that was waiting on the same lock. It was a deadlock from the same family as the hang-up crash, and I caught it only because I'd spent the morning learning how that family behaves.

## What it cost, and what lasted

To be fair to the bug, it cost me a whole working session to learn one rule, and it left locking and ordered teardown on the busiest path in the app. I wrote the rules up as a post-mortem that has to be read before anyone touches the call engine again, and that someone is usually me.

The rules have since been tested by change. In November I taught calls to recover from a dropped connection, so FAILED no longer ends a call straight away and is retried until recovery gives up. In December I rewrote the engine as shared code, so that the iPhone app could use the same one, and the comment above the CLOSED case still says, in so many words, that it is only this phone's own teardown reporting back.
