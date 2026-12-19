Hook: Turning one-to-one calls into group calls meant rewriting the most dangerous file in the app, on the same day it had stopped crashing. So before shipping I set an adversarial review loose on my own changes, and it found fifteen defects.

The worst thing the review found wasn't even in the code I'd just written. It was in the server, in code from the day before, and it meant that two people pressing the call button in the same group chat at the same moment could take down every call on the server at once. I only found it because I'd gone looking for trouble somewhere else.

That somewhere else was group calling. On the morning of 17 July I'd finally got one-to-one video calls working on real phones, after a crash on hang-up that I've written about separately, and that afternoon I started extending them to groups. The approach was a full mesh, which means every phone holds a separate connection to every other phone on the call and sends its own sound and video down each one. A one-to-one call becomes simply the case with a single connection, or leg.

## Fifteen findings from six reviewers

Because the change touched the call engine, the code that sets up and tears down calls and the place where one mistake can crash the whole app, I didn't trust my own reading of it. I ran what I call an adversarial review against the diff, which is the set of changes between the old code and the new. It used four reviewers, each looking through a different lens, plus two sceptics whose job was to argue with whatever the others found, and together they surfaced 15 defects, around 11 of which were real.

The one that frightened me most on the phone side was about how a group call ends. When a leg failed, the code that handled it checked a "group" flag before deciding whether to end the call, and the check was written so that it could never end a group call at all. That meant if the last other person dropped off, you'd be left on a screen that said "Connected" with your microphone still live and nobody on the other end, which is about the worst thing a calling app can do quietly.

So I changed the rule to decide on what survives the drop, ending the call when no legs are left, and never on whether it's a group. That made one-to-one calls the same rule rather than a special case, which is usually a sign the logic is finally the right shape.

## The defects that were waiting to crash

Several of the other findings were crashes in waiting. When someone left, the code destroyed their connection without first unhooking the video views that were still drawing their picture, which is a use-after-free, the kind of bug where code keeps using memory after it's been handed back. On a phone that ends with a segmentation fault, a crash so abrupt that the operating system simply ends the app.

The rewrite had also lost every one of the liveness checks the one-to-one code made before touching a connection. Background work could hold on to a leg, wait its turn, and then reach for a connection that had already been destroyed, so I put the check back, keyed to that exact leg's identity.

The addresses the phones swap while finding a route to each other, which WebRTC calls ICE candidates, were being dropped whenever they arrived before the leg they belonged to existed. That wasn't a rare accident, since the phone making the offer starts sending candidates before the other phone has built its side, so the queue for them had to move outside the leg and be filed under each person's ID. There was also a lock held across a call into the library that could itself be waiting on that same lock, which is a deadlock, two pieces of code each politely waiting for the other forever. I caught that one myself, partly because it belonged to the same family as the morning's hang-up crash.

The rest were smaller but visible. The video grid worked out its columns from one list and drew another, so a four-person call came out as three ragged rows. A refusal from the server because a call was full was silently swallowed, so the call screen just vanished without saying why.

## The landmine on the server

The server's problem was the one that could hurt everyone. It's written in Go, and when someone joined a call that was already running, one branch of the code let go of its lock and then walked through the table of people on the call. In Go, reading a table while another part of the program writes to it isn't an error you can log and recover from; it's a fatal error that stops the whole program.

So two people dialling the same conversation at the same moment could bring down the entire signalling server, the part that helps phones find each other and set up calls, and with it every call in progress for everyone. A bug in the phone would crash one person's call, while this one would have crashed all of them at once. The fix was to hold the lock for the whole walk and only send the messages after letting go. While I was in there, the same review turned up a call joined this way that was recorded in the chat as "Missed call" even though it had plainly connected, and after the fix it read "Call ended (0:04)".

## Who offers to whom

What came out of all this was a simple rule for setting up legs without glare, which is when both phones try to start the same connection at once, like two people stepping aside for each other in a doorway. Whoever is already in the call offers to the newcomer, and the newcomer only ever answers. The server handles joins one at a time under a lock, so whatever order people arrive in, exactly one side of every pair makes the offer.

Because every phone has to encode a separate stream for each other person, I capped calls on the server at 4 people on video or 8 on audio. I fixed all the defects before release and made the adversarial review a standing rule for anything that touches the call engine. It's expensive to run, but cheap next to a microphone left open on someone or a fatal that takes the server down.

One honest gap remained. A true three-way call stayed unverified that day, because my setup couldn't provide three real WebRTC endpoints at once, and a month later, on 19 August, another review found a group fault I'd missed. One invitee declining a group call collapsed the whole call for the people already connected, and a person who never answered could find their phone ringing forever.
