Title: Call recordings that lost 60 percent of their sound
Hook: Every emulator test passed, and the first real call kept 40 percent of its sound. The audio clock was waiting for the encoder.

On 1 December I built and shipped on-device call recording from server signalling to Android release in one day. Every emulator test passed on my code, yet the first live 1:1 recorded video call kept only about 40 percent of its sound. The muxer log showed 1,211 AAC frames in a 66-second clip. Each frame holds about a fiftieth of a second of sound, so a 66-second recording needs more than 3,000.

## Architecture and the morning video bug

The server half landed first behind a flag limited to a test account. It tracks who is recording, notifies everyone on the call and blocks anyone without permission. Because Rooster calls run as a full mesh where every phone sends decrypted audio and video straight to every other phone, the recorder's phone already holds every stream locally. No media crosses the server.

The on-device pipeline mixes all voices into one track, encodes audio to AAC and video to H.264, and muxes both into one MP4 file. It closes a one-minute segment every minute and joins them when you stop, so a crash costs at most the last minute.

Before the first client commit, copying video frames on the encoder's thread stalled camera delivery whenever the encoder fell behind. That cut live call video from 30 frames a second down to 7. Splitting video drawing onto one thread and encoder feeding onto another fixed it that morning.

## Moving the encoder off the audio clock

The afternoon sound loss was the audio version of the same mistake. The mixer ran on a 10-millisecond clock meant to blend a slice of each caller's voice every tick. That clock thread also fed the AAC encoder and waited for the muxer to write to disk. On a phone already running a live video call, those waits ran past 10 milliseconds. The clock fell behind, incoming audio piled up in the mixer and overflowed, and the overflow was dropped.

I took the clock off the encoder path. The 10-millisecond thread now only mixes audio into a bounded backlog. A second thread drains that backlog into the encoder in larger chunks timed by sample count instead of wall clock, and handles all waits. I also started the clock ahead of the encoder's one-second setup and capped each caller's mixer buffer at 500 milliseconds so stalls cannot grow memory forever. Adding two threads and a bounded backlog meant more concurrency to manage in exchange for intact audio under load.

On the next live call, a 98-second recording kept 98.1 seconds of sound with zero gaps even when the encoder fell 2 seconds behind. Every recording now logs maximum clock lateness and peak backlog size. Version 1.95.0 shipped about an hour later.

Finished recordings save to the phone's gallery or encrypted Cloud. For a call in a Workspace channel, a copy also goes to a folder only that organisation's admins can open.

## Why emulator tests missed it, and open items

My automated device tests ran on an emulator and covered a busy processor, a video call and a one-minute segment boundary. All of them passed on the broken build. The emulator never matched the combined video encode, decode, rendering and network load of a real call. I updated the device tests to count returned audio frames so shortfalls fail clearly, though live calls remain the real check for timing-sensitive media code.

Three items stayed open in my notes. Group and channel call recording was untested because no browser client existed to join as an extra caller, and a one-person channel call waits without recording. Recorded video settled around 11 frames a second on an emulator during a call, so I could not tell whether the limit was the recorder or the emulator. The AI's voice is also absent from recordings because it plays outside the call's audio.
