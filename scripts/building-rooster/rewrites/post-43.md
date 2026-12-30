Title: Finding out why the app felt slow
Hook: Each time you opened Rooster, it asked its filing cabinet far too many questions. I spent a morning teaching it to ask fewer.

Everything in Rooster that needs looking up goes through one drawer, one request at a time. That keeps things simple. It also means that if one request is slow, everybody behind it waits.

On 21 August I went through the things that happen each time somebody opens the app, and counted how many questions each of them asked.

## Asking one by one

The list of your chats was the worst. For each chat, the app asked who was in it. Then it asked what your role was, which it already knew. If you had fifty chats, that came to well over a hundred little trips to the drawer before you saw a thing.

It's like doing your shopping by going home after every item. Now it takes a list. One trip, all the chats.

The green dot that shows when you're online was similar. To tell each of your friends that you'd arrived, it looked up your own privacy setting again. For every friend. Your setting hadn't changed since the last friend.

## The search that stopped everybody

When somebody searched for a word, the server read all the messages in the whole of Rooster, everybody's, and then threw away the ones that weren't theirs. That's slow, and while it was going on nobody else could do anything.

Now it first works out which chats are yours and only looks there. The results are exactly the same. I compared them.

## What I left alone

I could have built a proper search index on the server, the way search engines do. But private messages are locked before they get there, so my server would have been indexing gibberish. The good search happens on your own phone, where your messages can be read by you.

It was all live the same day. There was no big rebuild and no new machine. I just looked at what was being asked and stopped asking for the same thing twice.

When somebody tells me that their website is slow and needs a bigger server, this is what I look at first. Quite often the server is fine.
