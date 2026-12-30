Title: Everything was fine, except that nobody could send a message
Hook: My server said it was healthy. Meanwhile a short video took four minutes and then gave up.

On the morning of 6 November, messages in Rooster were getting through only now and then. Pictures sometimes loaded. Videos didn't at all. I tried to send a small one from a test phone, and after four minutes it gave up.

I have a check that tells me if my server is well. I looked at it. It was well.

## One key

My messages live in a filing room, and there's one key to it. Whoever needs something takes the key, goes in, does their work and hangs the key back up. It sounds like a bottleneck, but they're so quick that nobody ever has to wait.

That morning somebody had walked off with the key.

I worked it out by asking the server different questions. If I asked it something it knew by heart, it answered in less than a thousandth of a second. If I asked for a list of chats, which is in the filing room, I waited 25 seconds and got nothing. And my health check only ever asked things it knew by heart. It had never tried the door.

## Who had the key?

I'll never know for certain. Restarting the server put everything right, and it also swept away the evidence. What I could do was look for everyone who might have done it. I went through my code and counted 56 places where the key gets taken. In 52 of them, if something went wrong halfway, nobody would have hung it back up.

So I fixed all 52. Now the key goes back, whatever happens inside.

## A caretaker

I also hired a caretaker, so to speak. Every 30 seconds he tries to get the key himself. If he can't get it three times in a row, he writes down who's in there and restarts the server. People might have to wait for a minute or two, but it no longer has to wait for me to wake up and notice.

That same afternoon a new feature did it again, during a test. It went into the filing room, remembered it needed something else and asked for the key it was already holding. At least by then I knew what I was looking at.

I still have the health check. I just don't ask it how people are doing.
