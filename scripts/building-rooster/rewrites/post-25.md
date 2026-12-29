Title: Signing call setup so my server cannot listen in
Hook: Calls were always encrypted, but my server passed on the setup details unchecked and could have changed them. Each phone now signs them.

Every call in Rooster was encrypted from day one because WebRTC encrypts media by default. Until 10 November, however, the setup details that anchor that encryption crossed my server with no check. Until both phones verified them, I could not truthfully show an "End-to-end encrypted" label on calls.

## What the server could have changed

To start a call, each phone sends the other an SDP, a description listing audio formats, video formats and network routes. The SDP also carries a certificate fingerprint. During the DTLS handshake, each phone checks that the other phone holds the certificate matching that fingerprint before encrypted media starts.

Because SDPs crossed my server unchecked, a compromised server could swap both fingerprints for its own. It could then decrypt one side and re-encrypt for the other while both phones showed a valid connection.

## Signing SDPs instead of encrypting them

I could encrypt SDPs or sign them. I chose signing because it closed the swap attack with much less machinery. My server still sees the fingerprints, yet it cannot substitute them without breaking the call.

Each phone now signs every SDP with its device identity key, the same key chat encryption built on Signal's design already uses. The other phone checks that signature against the contact's vouched account key and pins that phone for the rest of the call. If a signature fails, the call ends with "Couldn't connect securely". Older builds that do not sign SDPs still connect normally without the verified label.

## Moving consent into a direct channel

Two adversarial reviews on 10 November caught gaps I had missed. The first noted that live transcripts and the in-call AI still sent their switches and consent frames through my server. A hostile server could forge someone's consent to send their voice to the AI, or hide an active transcript while the screen claimed privacy.

A promise of no transcript and no AI had to come straight from the other phone inside the encrypted link. I left the label off until I added a WebRTC data channel 25 minutes later. A data channel is a private side lane inside the encrypted call for small messages. When both phones sign support for it, transcript and AI frames travel there and relayed copies are ignored. Every 4 seconds each phone reports whether a transcript or the AI is on and which peers it verified. The label needs fresh reports from every phone.

## Closing the remaining relay paths

A second review about 30 minutes later found narrow ways the server could still forge consent over the old relay. It could do it from a peer not yet connected, from a leg still being checked, or by stripping one side's signature block. No released build had transcripts or in-call AI yet, so I dropped the relay fallback. Those frames now travel inside the data channel or not at all.

The same review tied consent to the connection ID so a reused ID cannot borrow old consent. It checked that a one-to-one peer has nobody else on its side, and measured freshness over a round trip so a server holding messages back triggers staleness. I also made the server feature flag one-way: it can only hide the label, never add it. A connection that accepted an unchecked SDP while the flag was off can never become verified later.

Because every phone vouches for its own connections over the data channel, group calls gained the verified label too. I tested both one-to-one and group calls on real phones. In December, when the in-call AI relayed voice through my server, its "the AI is here" line took the place of the end-to-end line on voice calls. On 18 December I switched the in-call AI off, and the end-to-end line returned.
