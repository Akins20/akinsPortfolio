Hook: Call recording passed every test I could run on the emulator. Then the first real recorded video call came back with most of its sound missing, and the reason was a mistake I had already made, and fixed, that same morning.

Call recording went from the server to a release in a single day, 1 December, and almost all of the drama fitted into the afternoon. What I'd asked for was simple to state, which was recording that stays on your own phone, with everyone on the call told the moment it starts. The server's part landed first, keeping track of who is recording, telling everyone on the call at once and refusing anyone who isn't allowed to record. The whole feature stayed behind a switch that was off for everyone but a test account.

The phone's part landed a couple of hours later, and the design leaned on a choice I'd made back in July. Calls in the app are a full mesh, which means every phone sends its sound and picture straight to every other phone, so the recorder's phone already holds everyone's decrypted audio and video. The recording can be made right there, and nothing new has to cross the server during the call, which only ever learns who is recording.

## The same mistake, twice in one day

The recorder is a small pipeline, a chain of steps that each hand their work to the next. A mixer combines everyone's voices into one track, an encoder squeezes that raw sound into AAC, the standard compressed audio format, and the video goes through its own encoder as H.264. At the end, a muxer weaves the sound and picture together into one MP4 file. To protect against the app being killed halfway, it closes a one-minute piece every minute and joins them all when you stop, so a crash costs at most the last minute.

Before the phone's part was even committed, I'd already been bitten by timing once. My first version copied each video frame on the encoder's own thread, a thread being a separate lane of work the phone runs alongside the others, and that held the camera's frames back until the encoder had room. It cut the call's own video from 30 frames a second down to 7, which I caught and fixed by drawing the picture on one thread and feeding the encoder on another.

Then I recorded a live 1:1 video call, and only about 40 percent of the sound survived. The muxer's log showed 1,211 AAC frames in a 66-second clip, and since each frame holds a sliver of sound about a fiftieth of a second long, a clip that length needs more than three thousand of them.

## A clock that stopped to wait

The cause was the audio twin of the video mistake I'd fixed a few hours earlier. The mixer ran on a clock that ticked every 10 milliseconds, and on each tick it was meant to take a slice from everyone's voice and blend them. But that same clock also fed the encoder, and then it waited for the muxer to write to the file, so on a phone that was already busy running a video call, those waits took longer than 10 milliseconds. The clock fell behind, everyone's incoming sound piled up in the mixer until it overflowed, and the overflow was thrown away.

In other words, the one part whose only job was keeping time had been made to stand in a queue for slower work further down the line. Imagine a drummer who has to stop and help carry the amplifiers between beats, and you have more or less what my code was doing.

So I took the clock off the encoder's path entirely. The clock thread now does nothing but mix, dropping the result into a backlog, which is simply a waiting area for audio that's ready but not yet encoded. A second thread feeds the encoder from that backlog in larger chunks, timed by counting samples rather than by the clock, and that thread is the one allowed to wait. I also started the clock before the encoder's slow setup, which takes about a second, and capped what the mixer holds for each person at 500 milliseconds, so a stall can't eat memory without limit.

When I tested again on a live call, it recorded 98 seconds and kept 98.1 seconds of sound, with no gaps and nothing lost, even while the encoder fell 2 seconds behind. Every recording now writes a line of how late the clock ran and how big the backlog grew, so if timing starts to drift again I'll see it in a log instead of hearing it in a recording. The fix landed in the middle of the afternoon, and version 1.95.0 went out about an hour later.

## The tests that couldn't see it

As it turned out, the part that stayed with me wasn't the bug but the tests. My device tests ran on the emulator, which is a pretend phone running on my computer, and they were thorough on paper. They covered a busy processor, a video call and a recording that crossed the join between two one-minute pieces, and every one of them passed on the broken code.

They couldn't reproduce the loss because the emulator never loads the pipeline the way a real call does. A live call on a real phone is encoding and decoding video for other people, rendering it and running the network all at once, and that's what pushed the clock past its 10 milliseconds. So I changed the device tests to count the sound frames they get back, which would at least have made the shortfall visible, but I no longer treat a green test run as proof that timing is right.

The design itself didn't change. The recording is still made from what the mesh already delivers decrypted to the recorder's own phone. The cost of the fix is two more threads and a bounded backlog, which is more to reason about but is what keeps the audio honest under real load. The finished file goes where the recorder chooses, to the phone's gallery or their sealed Cloud, and for a call in a Workspace channel a copy also goes to a folder only that organisation's admins can open.

## What's still open

Recordings with complete audio are verified on a live call now, but two things are still open in my notes. One is a recording made during a group or channel call, which I couldn't test because the browser client I'd hoped to use as an extra participant was never built. A channel call with only one person in it just waits for others and, rightly, offers nothing to record.

The other is video that settled at about 11 frames a second, which I've only seen on the emulator while it was also carrying a call, so I can't yet tell whether it's the recorder or the emulator. There's also a known gap I chose to live with, which is that the AI's voice isn't in a recording, because it plays on the caller's phone outside the call's own audio. The note I wrote under all of this says that timing-sensitive media code is verified on a live call or not at all, because the emulator had happily passed the version that lost 60 percent of the sound.
