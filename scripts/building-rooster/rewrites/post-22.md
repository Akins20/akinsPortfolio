Title: What a review found in my group-call code
Hook: Group calls could leave your microphone on after everyone had left, and two people calling at once could stop the server. Both were fixed before release.

On the morning of 17 July I got one-to-one video calls working on real phones after fixing a hang-up crash. That afternoon I began extending calls to groups. I used a full mesh, where every phone holds a separate connection, or leg, to every other phone on the call and sends its audio and video down each one. A one-to-one call became a group call with one leg.

## Fifteen findings from six reviewers

Because this rewrite touched the call engine, I did not trust my own reading of the diff. I ran an adversarial review with four reviewers looking from different angles and two sceptics whose job was to challenge each finding. Together they surfaced 15 defects, around 11 of which were real.

The worst phone bug was about how a group call ends. When a leg failed, the code checked a "group" flag before ending the call. That check was written so it could never end a group call. If the last other person dropped off, your screen stayed on "Connected" with your microphone live and nobody on the other end.

I changed the rule to look at what survives the drop. The call ends when zero legs remain, never based on whether it is a group. One-to-one calls now use the same rule.

## Crashes inside the rewrite

Several other findings were crashes waiting for real use. When someone left, the code destroyed their connection before unhooking the video views drawing their picture. That use-after-free bug triggers a segmentation fault and kills the app.

The rewrite had also dropped the liveness checks the one-to-one code ran before touching a connection. Background work could hold onto a leg, wait its turn and then touch a destroyed connection. I restored the check, keyed to that leg's identity.

ICE candidates, the network route addresses phones swap to find each other, were dropped whenever they arrived before the leg existed. That happens often because the offering phone sends candidates before the other phone builds its side. I moved the candidate queue outside the leg and keyed it by person ID. I also caught a deadlock myself where a lock stayed held across a WebRTC call that waited for the same lock.

Two smaller UI bugs turned up as well. The video grid worked out its columns from one list and drew another, so a four-person call drew three ragged rows. A server refusal saying a call was full was also swallowed, so the call screen closed with no reason.

## The Go map crash on the server

The biggest risk was not in my new phone code. It sat in the Go signalling server from the day before. When someone joined an active call, one branch let go of its lock and walked through the map of people on the call. In Go, reading a map while another routine writes to it is a fatal crash that stops the whole program.

Two people pressing call in the same group at the same moment could bring down the signalling server and every active call on it. I fixed it by holding the lock for the whole walk and sending messages only after releasing it. The same review caught a call joined that way showing in chat as "Missed call" even though it connected. After the fix it showed "Call ended (0:04)".

## Avoiding glare and setting limits

To avoid glare, where both phones send offers at once, I added one rule. Whoever is already in the call offers to the newcomer, and the newcomer only answers. The server handles joins one at a time under a lock, so one side of every pair makes the offer.

Because every phone encodes a separate stream for each peer, I capped calls on the server at 4 people on video or 8 on audio. I fixed every defect before release and made adversarial reviews a standing rule for call-engine changes.

A true three-way call stayed untested that day because my desk setup could not run three real WebRTC endpoints at once. On 19 August another review found a group bug I had missed. One invitee declining a group call collapsed the call for everyone already connected, and someone who never answered could have their phone ring forever.
