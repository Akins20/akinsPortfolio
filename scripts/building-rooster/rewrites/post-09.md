Title: Scaling encrypted groups with content-key fan-out
Hook: Copying every group message per phone capped groups at 50 devices. Content-key fan-out raised the cap to 250 after reviews caught a forgery.

In Rooster's first group-encryption format, sending a message copied the full text and the small stand-in photo preview once for every phone in the room. Past 24 devices the app dropped the preview image to fit, and at 50 devices the room hit a hard cap. On 26 October I started replacing per-device copying with content-key fan-out.

## Measuring real payload sizes first

Content-key fan-out encrypts the message body once under a fresh per-message content key. It then copies only that small key to each phone over the private channel each pair of phones already shares.

Before designing around it, I benchmarked the real encryption library in a test instead of doing maths on paper. Two numbers corrected my assumptions. Short text was never hitting the 50-device cap because it already fit 450 devices inside the server's 256 KB limit. Attachments were the bottleneck: at 50 devices, a message with a preview image reached 229 KB. Second, the very first message to any phone costs 2,392 characters no matter how small the payload is, because it carries post-quantum setup material. A brand-new room of 300 devices would need 734 KB for its first message and very little after that.

## The forgery in revision 1

I wrote revision 1 that afternoon and ran three separate adversarial reviews on the cryptography, rollout and implementation. All three rejected the design.

In revision 1, the message body was protected only by AES-GCM under the shared content key that every room member holds. Anyone holding an AES-GCM key can produce a valid tag. A dishonest member could encrypt fake words under the same key, label them with someone else's name and work with the server to swap them in. The shipping per-device format did not allow that forgery, so revision 1 lost ground on security.

The reviews caught three more gaps against the real code. The server creates the message ID later, so the phone could not bind it at seal time. Nothing in the app ever republished a device's capabilities, so my rollout switch would never have turned on. Also, the real cost in large rooms was network round trips while holding a lock, not processor time. One reviewer also spotted a live bug where the guard stopping plaintext from overwriting an encrypted message only fired for one exact version number, and I fixed it that day. The estimate grew from 8.5 days to 13 days.

## Three checks before opening a message

The shipped format runs three checks on every phone before opening a group message. First, each phone's sealed packet, its slice, carries a SHA-256 hash of the message body beside the content key over the sender's private channel. That binds the body to the sender.

Second, a hash of the content key sits in the visible message header so every member sees the same commitment. Without it, a sender could build two keys that open one ciphertext into two different texts for different halves of the room. Third, length-prefixed associated data binds the room, sender, sender device number, sender message ID and revision number into the seal. Prefixing each field with its length stops two field sets from blurring together, and blocks cross-room moves or edit replays.

{{diagram}}

A failed check causes a hard refusal with no retries and shows a clear notice in the chat without blaming the reader's phone. `GroupSealTest` now tests these protections, including the member forgery attack.

## Keeping envelope version 1

My first draft gave the new format a new envelope version number. The reviews warned that older builds unable to read it would think the message was not addressed to them, loop resend requests for two weeks and then tell the user the messages were missing from their phone.

The envelope stayed at version 1 with optional fields instead, and each slice is still a valid old-style message. An older build opens its slice as usual and shows "This message needs a newer version of Rooster".

Three supporting changes made large groups practical. When a group is created or grows, the app opens channels to new phones in the background, 8 at a time outside the lock, so the first real message stays fast. A room's full device list now returns in one request instead of one per member. Late-joining phones merge one new slice into the stored message instead of re-encrypting for the whole room. Because the server detects an envelope by its opening characters, any rewrite must place the version field first.

The changes deployed on 29 October, server first, behind a feature flag called `groupContentKey`. At 50 devices an attachment dropped from 215 KB to 16.5 KB and kept its preview picture. The ceiling rose from 50 to 250 devices when every phone in the room supports the new format; a single older build still holds the room to 50.

I chose this over Signal-style sender keys, where each member reuses one key across messages until someone leaves. An August review found that sender keys fixed none of the known breaks and weakened immediate removal and device seizure. No key in Rooster's group design outlives a single message.

When I logged the build, only one build carried the new code, so a real two-phone send and large-room network timings were not yet measured. Only the emulator was publishing the new envelope version in the live directory.
