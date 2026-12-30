Title: How a private message shows up on a locked iPhone
Hook: My server can't read your messages. So how does the iPhone show them to you before you've opened the app?

You know the little preview on your lock screen. "Mum: are you eating with us?" For most apps that's easy. The server knows what the message says and passes it to Apple.

Mine doesn't know. Your messages are locked before they leave your friend's phone, and only your phone can open them. On Android, the app itself wakes up for a moment and does that. On an iPhone Apple won't let you. If you try to wake your app each time, Apple puts up with it for a while and then starts dropping messages.

## A small helper

Apple does allow you to have a helper. It's tiny, it gets a few seconds and hardly any memory, and it's allowed to look at a message before it's shown.

So my server sends the locked message with a plain "New message" on it. The helper opens it on your phone and puts the real words in. If it can't manage in time, you see "New message". Neither Apple nor I get to read it.

## Only once

There's a catch. A message in Rooster can only be opened once, because the key changes every time. If the helper has opened it, the app can't do it again. So the helper leaves a sealed note for the app: I've opened this one, here's what it said.

They also have to stay out of each other's way. If both reach for the same file and the phone falls asleep at that moment, Apple switches the whole thing off. So they take turns, and the helper is in and out as fast as it can be.

## The token

I had all of that built, and not one message came through. For ten days I'd overlooked that the iPhone app never told my server how to reach it. It's like throwing a party and forgetting to put the address on the invitations.

I also taught the server to deal with the photos and videos that iPhones make, since other phones can't always open them.

What I haven't been able to do yet is try it on a real iPhone with everything switched on. The pretend one on my computer can't receive real messages from Apple. So I won't tell you that it works until I've seen it light up on a table.
