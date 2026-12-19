Hook: One developer, one small rented server and a wish list that included one-to-one, group and channel calls. The line I drew on the first day was that the server would never carry a single byte of anyone's voice or video.

Five months on, the server still hasn't carried any. Every call feature I built after 16 July, from group calls to recording to the AI guest, was shaped by that one decision, and most of the interesting problems in this part of the story came from honouring it rather than from breaking it.

The reasoning was arithmetic more than principle. Everything ran on one budget server, the same box handling chat, and sound and video are by far the heaviest things an app like this moves. If calls flowed through that box, its bandwidth bill and its capacity would be set by how much people talked, which is a number I couldn't control or afford.

## A server that only makes introductions

So the server became what's called a control and signalling plane, which is a grand name for a matchmaker. It knows who is calling whom, it rings the right phones, and it passes along the short messages the phones need in order to find each other, and then it gets out of the way. The calls themselves run over WebRTC, the technology most apps use to send live audio and video straight from one phone to another, arranged as a mesh in which every phone on a call connects directly to every other.

The controls, like start, accept, decline and hang up, go over ordinary web requests. The setup messages, the descriptions each phone sends of itself, called SDPs, and the candidate addresses it can be reached at, called ICE candidates, travel over the live connection the chat already keeps open, each one sent only to the phone it's meant for. Live calls are kept in the server's memory rather than a database, with one live call per conversation and a ring that gives up after 45 seconds. The caps are 4 people on video, 8 on audio and about 20 calls at once across the whole server.

## The bug that ate every offer

One problem in the signalling nearly sank the design before a single call connected, and by my count five of the six design passes I ran missed it. The chat connection's reader silently dropped any message bigger than 2,048 bytes, which had never mattered for chat, but an SDP offer runs between 3 and 8 kilobytes. Every single call offer would have vanished without an error, so I raised the limit to 32,768 bytes and set it explicitly, and that was the difference between calls working and calls mysteriously never starting.

The record of each call was a pleasant simplification. When a call ends, the server writes an ordinary chat message of type "call" into the conversation, in human words like "Missed video call" or "Call ended (2:34)". The chat list previews the raw text, so a machine code would have leaked into it. There's no separate calls table and no change to the database's structure, and the thread itself becomes your call history.

## Where I spent money instead of effort

Direct connections between phones have one big catch, which is that most phones are hidden behind NAT. That's the trick home routers and mobile networks use to share one public address among many devices, and it means two phones often can't see each other directly. A free service called STUN can tell a phone what its public address looks like from outside, which is often enough. But on stricter networks, such as mobile carriers that pack many customers behind one address, roughly 10 to 20 percent of calls fail without a relay.

That relay is called TURN, a server that carries the call's encrypted media when a direct path is impossible, and it's needed even for one-to-one calls. This was the one place I chose to pay rather than build, so I used Cloudflare's hosted TURN, including a route over the same port as secure websites for networks that block everything else. The media still never touches my box, because the relay is theirs, and it stays encrypted the whole way through.

My server's only job there is handing out short-lived passwords for the relay, and only to someone already in a live call, so nobody can farm them. It does that through a small interface that doesn't care who provides the relay, which means swapping to a self-hosted one would be a single change if I ever wanted it.

The relay bit me twice afterwards. The very next day I found that the server fetched those passwords only after telling the other phone to go ahead, so an offer could arrive before the phone answering had what it needed. That was harmless while the server ran without TURN and real once the relay was live, so it now fetches first and sends second. Then on 10 November I found that the passwords' one-hour lifetime was cutting long relayed calls off at the hour, so they now last four hours.

## What the line cost, and what it bought

To be fair to the trade, the line has a price. Because every phone has to send its own stream to every other phone, calls are capped at 4 people on video and 8 on audio, and about 20 calls can run at once. There are no 32-person calls until I build an SFU, a server that receives each person's stream once and forwards copies to everyone else. Keeping live calls in memory also means a redeploy forgets them, which I accepted because the media between the phones carries on through a server restart anyway.

In exchange, the server's media bill is close to nothing, and the calls are end-to-end between the phones by default. On 27 November I added a privacy setting that sends every call through the relay, so the other person never sees your IP address. It got its own switch on the server precisely because relay minutes cost money, and for each person it's off unless they turn it on.

The SFU is still unbuilt, and the caps in the server's code still read 4, 8 and 20. My plan names Cloudflare's own media service as the natural fit, since the relay already runs there, and I designed the AI guest, transcripts and recording to keep working if it ever arrives. Until then, my server spends its days making introductions.
