Hook: The plan was to mix the AI's voice into the caller's microphone, so that everyone on the call would simply hear it. The function for doing that looked right and did nothing at all, and I had to take the library apart to find out why.

The design I wanted for the in-call AI was the tidiest one I could think of. The person who invited the AI would carry it on their phone, and its voice would be slipped into their outgoing microphone audio, so it would travel to everyone else inside the ordinary encrypted call, like one more voice in the room. Nobody else would need to do anything, and the server would never touch a word of it.

## Three hooks I thought I had

To build that on 6 November, I was counting on three hooks in stream-webrtc-android 1.3.8, the ready-made Android build of WebRTC that carries the app's calls. A hook here just means a place where the library lets your own code join in. The first, `setSamplesReadyCallback`, hands you a copy of what the microphone records. The second, `AudioTrack.addSink`, gives you each other person's voice as raw PCM, which is sound stored as plain numbers, the samples a speaker turns back into a wave.

The third, `setAudioRecordDataCallback`, was the important one. It promised to hand me the microphone's buffer, the small chunk of freshly recorded sound, before WebRTC sent it, and to let me change it in place. That was my way in, since I could write the AI's audio straight into that chunk and let it ride the call like any other voice.

It never worked. I set it up, the code looked correct, and my function was simply never called, however long the call ran.

## What the jar actually said

When code looks right and still does nothing, you can either keep staring at your own side or go and look at the other side, so I decompiled the library. Android libraries ship as a compiled jar, which is a bundle of code that has already been turned into something only the machine reads, and a tool called `javap` turns it back into a readable list of what each piece holds and does.

The answer was plain once I could see it. The setter stored my function in a field, and then nothing ever read that field again. The part of the library that actually drives the microphone, `WebRtcAudioRecord`, was built without it, and its recording thread never called it, so there was no way to put the AI's voice into the outgoing call audio through that path at all.

I checked the other two hooks the same way before trusting them, because by then I trusted nothing on faith. Both were real, since `addSink` leads straight into the library's native code and the copy of the microphone really does arrive after every recorded chunk. So I had two working ears and no mouth.

## The AI becomes a guest

That meant changing the shape of the whole feature, and I did it that same day. The AI now runs as a "guest" hosted on the caller's phone, which uses its two working ears to build what the AI hears. It mixes its own microphone with the voices of the people on the call who have said yes to being heard, and it streams that mix to the AI only while someone is speaking.

The AI's voice can't go back through the call, so it goes around it instead. My server opens what I called listen sockets, one for each other person on the call, and passes the AI's replies down them, so every phone plays the AI's voice locally. Those sockets carry only what the AI says, rebuilt from its own output, and never what the people said or the usage figures behind it. I also kept a fallback in reserve, a marker word in replies that the app would block before it was shown, in case I ever needed another route.

{{diagram}}

My commit at the end of that day said, in capital letters, that none of it had yet been tried on a real call. When I did measure it working, the guest stayed silent through two straight legs of people talking to each other, and when I asked "Rooster, what's twelve times twelve?" it answered in 0.56 seconds.

## The seam I had to name

To be plain about it, this was a real trade, and it wasn't a small one. In the plan I started with, the AI's audio would have travelled inside the encrypted audio between the phones. In the shape I ended up with, it crosses my server instead, which is a genuine privacy seam, and the "end-to-end" label on calls later had to account for that honestly rather than paper over it.

I accepted that because it was the difference between the feature existing and not existing on this library, and the seam has kept showing up since. When I built call recording on 1 December, the plan listed as a known limit that the AI's voice isn't in the recording, because it plays on the caller's phone outside the call's own audio. On 18 December I moved the small "the AI is here" mark to a quiet line under the call timer. On voice calls I let it take the place of the end-to-end line, since once the AI relays the audio, the call is no longer only between the two of you.

Looking back, the setter itself still deserves a warning. In December I built a noise filter and a way to share your phone's sound while sharing your screen, and both work on the microphone's buffer through that same `AudioRecordDataCallback`, on the same library version. Both sit behind switches that are still off, and so far they've only passed unit tests, which exercise my own code directly rather than the library's, so they still have to prove on two real phones that the library ever calls them.

The dead setter cost me the clean design, but decompiling the jar turned a day of confusion into a decision I could build on. The field is still there in version 1.3.8, holding whatever you hand it and passing it to nobody.
