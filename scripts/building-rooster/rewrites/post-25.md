Hook: My calls were already encrypted, but the details that set up that encryption passed through my server and nobody ever checked them. Until I did, I couldn't honestly tell anyone their calls were end-to-end encrypted.

Every call in the app was encrypted from the very first day, because WebRTC, the technology that carries the calls, encrypts everything by default. The trouble was in how the two phones agree on that encryption, and on 10 November I finally faced the fact that the agreement went through the one place I'd been promising people it didn't need to trust, which was my own server.

## The envelope everyone could open

To start a call, each phone sends the other a description of itself, called an SDP, which lists things like the sound and video formats it supports and how to reach it on the network. It also carries a fingerprint, a short summary of that phone's encryption certificate, which works like the seal on an envelope. When the call connects, the encryption handshake, known as DTLS, checks that the phone on the other end really holds the certificate matching that fingerprint, and only then does the encrypted audio and video start to flow.

The weak point was that these descriptions travelled through my server, and nothing checked the fingerprints against anything the phones already trusted. In principle, a compromised server could swap both fingerprints for its own and sit quietly in the middle of the call, decrypting one side and re-encrypting for the other, while both phones happily reported a secure connection. I had no reason to think anyone had done that, but I also had no way to show they couldn't, and that's the bar a label like "end-to-end encrypted" should have to clear.

## Sign, don't seal

There were two ways to close that gap. I could seal the descriptions, encrypting them so the server couldn't read them at all, or I could sign them, leaving them readable but adding a signature that proves which phone wrote them, much like a handwritten signature on a letter that anyone can read. I chose to sign, because it closed the hole I actually cared about with far less machinery.

So each phone now signs every description it sends with its device identity key. That's the same key the chat already uses for its encrypted messages, built on Signal's design, so I wasn't inventing a second identity system. The phone on the other end checks the signature against the device the other person's account vouches for, and then pins it, so that the same phone has to be on the other end for the rest of the call. If a signature doesn't match, the call ends with "Couldn't connect securely", and older versions of the app that don't sign anything carry on as before, without a label, so nobody who hasn't updated loses their calls.

The label itself was deliberately cautious. "End-to-end encrypted" would only show on a one-to-one call that was verified and connected, and only when the verified account was the other member of that same chat.

## What the reviews wouldn't let me claim

I ran two adversarial reviews, sets of independent checks each told to find a way around what I'd built, and the first one showed me something I had to respect. Calls could carry live transcripts and the in-call AI, and the frames that switched those on and off, including each person's yes to being heard, were still relayed by my server. That meant the server could forge someone's consent and have their voice sent to the AI, or hide that a transcript was running while the call claimed to be private.

In other words, a promise of "no transcript and no AI on this call" couldn't rest on the server's word. It had to come from the other phone itself, from inside the encrypted connection. So at first I left the label switched off until I'd built a way for the phones to talk directly.

That way arrived twenty-five minutes later, as a data channel, which is a private side lane inside the call's encrypted connection for small messages rather than sound. Where both phones signed that they supported it, transcripts and the AI's frames moved inside it and any relayed copies were ignored. Every four seconds each phone also reports there whether a transcript or the AI is on and which of its connections it verified, and the label now needs that report, fresh, from every phone on the call.

## The second review, and the label today

The second review, about half an hour after that, found that the server could still forge a yes through the old relay in a few narrow ways. It could do it from a phone the other side had no connection to yet, from a connection still being checked, or by stripping one side's signature block off a message. Since no released version of the app had transcripts or the AI in calls yet, nothing needed the relay for them, so those frames now travel inside the channel or not at all.

The same review tightened smaller things. A yes now belongs to the specific connection it was given on, so a reused ID can never borrow someone else's consent, and a one-to-one call checks that the other phone has nobody else on its side. Freshness is measured over a round trip, so a server holding messages back makes the channel go stale instead of looking healthy.

I also made the trust run in one direction only. The server switch for this feature can only ever take the label away and never add it. A connection that accepted an unchecked description while that switch was off is never treated as verified again, so you can't launder an unverified call into a verified one.

The honest limit is that the server still sees the fingerprints, since I signed rather than sealed; it just can't substitute them without the call ending. Because every phone now vouches for its own connections over the channel, group calls could carry the label too, and it was tested on real phones for both one-to-one and group calls. I'd rather show a label that's true for exactly the case it covers than a reassuring badge that claims more than I can prove.

That principle got its test in December. When the AI joins a call, its voice reaches people through my server rather than inside the encrypted audio, so on voice calls its little "the AI is here" line took the place of the end-to-end line. On 18 December I switched the AI in calls off for now, and the end-to-end line went back where it belongs.
