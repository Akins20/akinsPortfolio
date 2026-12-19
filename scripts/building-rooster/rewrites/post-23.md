Hook: An incoming call has to ring loudly even when the app is in the background or not running at all. Android forbids the one thing a call most needs to do from there, which is switch on the microphone and camera.

For the first day of calling, you could only receive a call if you already had the app open in front of you. If it was in the background, the call arrived through the same path as an ordinary message, so it turned up as a silent line of text in your notifications, with no ringtone and no way to answer it. On 17 July, with calls finally working on real phones, I set out to make a phone ring like a phone.

## What a call push has to do

The way a sleeping app hears about anything is a push notification, a small message that Google's servers deliver to the phone even when the app isn't running, which wakes it up just long enough to react. My job was to make a "call" push do something very different from a "message" push.

So a call push now posts a proper incoming-call notification, using Android's CallStyle, which gives it the familiar caller's name with Answer and Decline buttons. It goes out on its own notification channel, the setting Android uses to decide how loud and how insistent a notification may be. That channel is marked high importance, with ringtone audio, vibration and a full-screen intent, which lets it take over the screen the way a normal phone call does. It's kept apart from the quiet, low-importance channel used by the notification you see during a call, and Android's own call monitoring picks it up as a real call.

## The button that can't answer

That's where the platform started to push back, and in the end its rules became the design. Answering a call means switching on the microphone, and the camera for video, and an app is only allowed to do that from a foreground service, which is a part of the app Android lets keep running with a visible notification. Android refuses to start one of those from the background, with a SecurityException, and the background is exactly where a ringing push lives.

So Answer doesn't actually answer. It's a link that opens the app, and only once the app is in front of you, which Android calls the top process, does it accept the call and start the microphone. The phone's log confirmed it at the moment it mattered, showing the service allowed to start with the app's state marked as TOP. Answering from the notification still goes through the permission check, rather than assuming you've already said yes to the microphone.

Decline is the opposite case, and it must never touch the microphone or camera at all. It's a small receiver registered with Android in advance, which tells the server you've declined, clears the notification and finishes, without ever opening the app. Since it never starts capture, declining can never trip the error that answering has to tiptoe around.

## Ringing for an app that isn't running

The next problem was that the app might not be running at all when the call arrives. Normally an incoming call reaches the app over its live connection to my server, but a phone that's been asleep has no live connection, so the ring can't be rebuilt from there.

So the push itself carries everything the person answering needs, and the app tucks it into a holding spot as soon as it wakes. When the screen that shows calls first starts listening, it picks the call up from that spot and rebuilds it. It's the same trick I already used for opening a conversation from a notification, and it means the app can be woken from nothing and still know exactly which call you're answering.

On Android 14 and later there's one more limit. The permission that allows a full-screen ring is reserved for apps registered as calling or alarm apps, so on many phones the takeover screen quietly becomes a heads-up notification instead, the banner that drops down from the top. It's still answerable, and I treated it as the platform behaving as designed rather than as a bug to fight.

{{screenshot}}

I tested it on a real phone with the app in the background and its connection to the server dropped. The push rang with Answer and Decline, the notification said "Incoming video call" when it was one, and the ringtone took over the phone's audio. Answer opened the app and accepted from the front with no crash, while Decline left the app closed and started nothing. When I tried that same call again afterwards, the server said it no longer existed, which proved the decline had really landed.

## A launcher, not an actor

The principle fits in a line, which is that the notification is a launcher and never an actor, and everything that captures sound or picture starts only once the app is in front. The price is one extra step when you answer, since the app opens and then accepts rather than accepting in place, but the alternative was crashing the app at the exact moment someone picks up.

Even so, ringing turned out to have more edges than one afternoon could find. A month later, on 19 August, I fixed a set of ring and teardown faults. Among them was a phone that kept ringing forever because the person had never answered, which meant the server didn't count them as part of the call and never told them it had ended. That same round tagged each ring with its own call, so two rings could exist at once without ending one silencing the other.

On 10 November I stopped a refused microphone from declining the call outright, so it now keeps ringing and offers to try again. On 27 November I noticed the phone rang for a minute while the server gave up on an unanswered call after 45 seconds, so a phone that missed the end kept ringing for a call that was already over. It now gives up at the server's 45 seconds, with a test that reads the server's own number so the two can never drift apart. And the Settings screen finally tells you when Android has taken away the full-screen ring, with one tap to the switch that brings it back.
