Title: Working around a dead audio hook in Android WebRTC
Hook: One WebRTC function that should let me change the microphone sound was never called. The AI's voice now reaches the other phones through my server.

On 6 November I planned to host Rooster's in-call AI on the caller's phone. Its replies would mix straight into the outgoing microphone buffer in `stream-webrtc-android` 1.3.8. That would carry the AI's voice inside the regular encrypted peer-to-peer call with no server involvement. My callback compiled and registered cleanly, yet WebRTC never called it once during a live call.

## Inspecting the compiled jar

The original plan relied on three callbacks in `stream-webrtc-android` 1.3.8. `setSamplesReadyCallback` hands you a copy of what the microphone records. `AudioTrack.addSink` hands you each remote caller's voice as raw PCM audio, sound stored as plain sample numbers. `setAudioRecordDataCallback` promised to hand me the outgoing microphone buffer so I could write the AI's voice into it before WebRTC sent it.

When `setAudioRecordDataCallback` never ran, I decompiled the library jar with `javap`, the Java bytecode inspection tool. The setter stored my callback in a field that nothing ever read. `WebRtcAudioRecord`, the class driving the microphone thread, was built without it and never called it.

I checked the other two hooks with `javap` before trusting them. Both were real: `addSink` leads straight into native code, and the microphone copy fires after every recorded chunk. I could capture both sides of the call, yet I could not inject audio back into the outgoing microphone track.

## The listen sockets

That same day I changed the design. The AI now runs as a "guest" hosted on the caller's phone. The phone mixes its local microphone with voices from other callers who said yes to being heard. It streams that mix to the AI only while someone speaks.

Because the AI's voice could not ride back through WebRTC, my server opens a listen socket to each other phone on the call. It passes rebuilt AI audio down those sockets for local playback. Listen sockets carry only what the AI says, never human speech or usage figures. I also kept a marker-word filter in reserve so replies could be blocked before display if I ever needed a fallback.

{{diagram}}

My commit at the end of 6 November warned in capital letters that none of it had been tested on a real call yet. When I tested it live, the guest stayed quiet across two segments of human talk. When I asked "Rooster, what's twelve times twelve?", it answered in 0.56 seconds.

## What this changes for privacy

Routing AI audio over my server created a privacy boundary the peer-to-peer plan did not have. When I built call recording on 1 December, I noted that the AI's voice is left out of recordings because it plays outside the call's audio. On 18 December I moved the active-AI indicator under the call timer. On voice calls I let it replace the end-to-end line, because once my server relays AI audio, the call is no longer only between the two phones.

The dead setter is still a trap in version 1.3.8. In December I built a noise filter and screen-share audio sharing that both use `AudioRecordDataCallback` on the same library version behind off-by-default switches. Both have only passed unit tests on my code so far and still need testing on two real phones.
