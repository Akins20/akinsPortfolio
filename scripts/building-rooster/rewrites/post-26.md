Title: Keeping call audio and video off my server
Hook: My server rings the phones and helps them connect. Sound and video go directly between the phones, or encrypted through a paid relay.

From the first calling commit on 16 July, I set one rule for Rooster's single budget server: it would never carry a byte of voice or video. That same box ran chat, and routing live media through it would tie its bandwidth bill and capacity to how much people talked. Five months later, the server still carries zero media.

## Signalling in memory

The server acts strictly as a control and signalling plane. It tracks who is calling whom, rings phones, forwards setup messages and steps out of the way. Calls run over WebRTC in a full mesh where every phone sends encrypted audio and video straight to every other phone.

Actions like start, accept, decline and hang up travel over normal HTTP requests. Setup messages, the SDP descriptions and ICE candidate network addresses, ride over the open chat WebSocket to the phone they are meant for. Live calls stay in server memory instead of a database, with one live call per chat and a 45-second ring timeout. Keeping live calls in memory means a server redeploy forgets them. I accepted that because peer-to-peer media keeps running through a restart anyway.

The server caps calls at 4 people on video, 8 on audio and about 20 calls at once across the box. Larger calls such as 32-person rooms would need an SFU, a media server that receives each stream once and forwards copies out.

## The 2 KB limit and chat call records

One signalling bug nearly stopped calls before the first test, and five of my six design passes missed it. The chat WebSocket reader dropped any frame bigger than 2,048 bytes with no error. An SDP offer runs between 3 and 8 kilobytes, so every offer would have vanished. Raising the limit explicitly to 32,768 bytes fixed it.

Call history needed no extra database table. When a call ends, the server writes a normal chat message of type "call" with readable text like "Missed video call" or "Call ended (2:34)". Chat lists preview raw message text, so plain words stayed clean with no schema change.

## Paying for Cloudflare TURN

Direct links between phones hit NAT, the address sharing used by home routers and mobile carriers. A free STUN service tells a phone its public address, which works for most calls. On stricter networks, roughly 10 to 20 percent of calls fail without a relay.

That relay is TURN, which forwards encrypted media when direct links fail. I paid for Cloudflare's hosted TURN instead of running my own, including a route over the standard HTTPS port for strict firewalls. Media stays encrypted and never touches my box. My server only hands out short-lived relay credentials to active call members through a small swappable interface so nobody can farm them.

Two relay bugs showed up after launch. The next day I found the server fetched relay credentials only after telling the other phone to go ahead, so offers arrived before credentials were ready. I switched it to fetch first. On 10 November I found the one-hour credential lifetime cut off long relayed calls at 60 minutes, so I extended it to four hours.

On 27 November I added an opt-in privacy setting that routes all call media through the relay to hide your IP address. Because relay minutes cost money, it starts off and has its own server switch. The SFU is still unbuilt, with Cloudflare's media service noted as the likely fit if group calls outgrow the 4, 8 and 20 limits.
