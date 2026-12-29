Title: Ringing an Android phone when the app is closed
Hook: Android blocks starting a microphone from the background. Rooster's call notification opens the app first and accepts the call from there.

For the first day of calling, you could only receive a call if Rooster was already open on screen. When the app sat in the background, a call arrived through the normal message path as silent text in the notification shade. There was no ringtone and no way to answer. On 17 July, once real-phone calls worked, I built a real incoming ring.

## Call notifications on their own channel

A stopped app hears about events through push notifications from Google's servers, which wake the app briefly to react. A call push needed to behave very differently from a chat push.

Rooster now posts an incoming-call notification with Android's `CallStyle`. It shows the caller's name with Answer and Decline buttons. It runs on its own high-importance channel with ringtone audio, vibration and a full-screen intent that takes over the screen like a phone call. That channel stays separate from the quiet channel used during an active call, and Android's call monitoring recognises it as a real call.

## Why Answer opens the app first

Answering a call requires starting the microphone, and the camera for video, inside a foreground service with a visible notification. Android throws a `SecurityException` if an app starts a media foreground service from the background. A ringing notification lives in the background.

Because of that rule, tapping Answer does not answer in place. It opens the app to the front, which Android logs as the `TOP` process state. Only then does the app check permissions, accept the call and start the microphone. That adds one extra screen step when picking up, yet avoids crashing right as someone answers. Phone logs confirmed the service started once the app reached `TOP`, and answering from the notification still runs the permission check.

Decline takes the opposite path and never touches the microphone or camera. A pre-registered receiver tells the server you declined, clears the notification and exits without opening the app.

## Cold starts and Android 14 limits

A sleeping app has no open live connection to my server when a call arrives. To handle cold starts, the push carries all call details, and the app saves them in a holding slot on wake. When the call screen starts listening, it reads that slot and rebuilds the call. That is the same trick I already used to open chats from notifications.

On Android 14 and newer, full-screen ring permission is reserved for calling or alarm apps. On many phones the full-screen takeover falls back to a heads-up banner at the top of the screen. The call is still answerable, so I treated that as normal Android behaviour.

{{screenshot}}

I tested this on a real phone with the app in the background and its live server socket dropped. The push rang with Answer and Decline, labelled video calls "Incoming video call" and took over phone audio. Answer opened the app and connected without a crash. Decline kept the app closed, and retrying that call showed the server had already ended it.

## Later ring fixes

Ringing still had edge cases after that day. On 19 August I fixed a bug where a phone kept ringing forever if nobody answered. The server did not count them in the call and never sent the end signal. That same update tagged each ring with its call ID so two rings at once would not silence each other.

On 10 November I stopped a refused microphone prompt from declining the call outright. It now keeps ringing and offers to retry. On 27 November I found the phone rang for 60 seconds while the server cancelled unanswered calls after 45 seconds. Both now use 45 seconds, verified by a test that reads the server's constant. Settings also warns when Android turns off the full-screen ring, with one tap to the system switch.
