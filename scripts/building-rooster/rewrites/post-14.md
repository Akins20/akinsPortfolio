Hook: After I reset encryption on one phone, my contact on the other side couldn't send me anything until they tapped a button marked "Accept anyway". Removing that block was easy, and turning down the even easier fix was the part that mattered.

On 1 September I reset encryption on one of my test phones, and my contact on the other phone was immediately blocked from sending me anything until they tapped "Accept anyway". It was the classic safety-number block that Signal made familiar, and when I hit it live it felt like pure friction, a wall put up in front of someone who had done nothing wrong. The awkward part was that I had built that wall myself, carefully, about four weeks earlier.

## How the wall went up

To explain why it existed, I need to explain trust on first use. Every account in the app has an account key, a long-term key that belongs to the person and vouches for each of their phones. The first time your app sees a contact's account key it pins it, which means remembering it as the right one. That's trusting the server exactly once, at first contact, and afterwards any change is suspicious, because a reinstall and an impersonation look identical from where your phone sits.

When I first built pinning in early August, a changed key simply stopped messages, and on 6 August I found that the refusal was invisible. Sending to someone who had reinstalled just said "Not sent", forever, with no reason and no way to accept the new key. The refusal was right, but being unable to explain or undo it wasn't, so that day I added a banner that named the person, said plainly that a reinstall and an impersonation look the same, and offered to accept.

Later the same day I added a security code two people can compare, sixty digits worked out from both people's account keys, so that accepting a change could be checked rather than taken on faith. I used digits rather than letters because they get read aloud down bad phone lines, where b, p and d sound alike. On the banner, comparing came first, and the button to skip it said "Accept anyway", because that's what it was. It was careful, honest work, and by September it was the thing blocking a perfectly ordinary reset.

## Three options, and the one I picked

I decided the new approach that same day, 1 September, and I weighed three options. I could keep the block, or I could accept new keys automatically unless the two people had already compared codes, or I could never block at all and always notify. I chose never block, always notify.

So now, when a contact's account key genuinely changes, the app re-pins the new key on its own, carries on sending, and shows a calm notice once, which the person can dismiss. It also drops any old "verified" mark for that contact, since a code they compared against the old key says nothing about the new one.

The tempting shortcut was a question I asked myself directly, which was whether the server could just auto-correct keys for everyone. The answer was a hard no. The server only relays public keys, and every phone already fetches them and notices a mismatch on its own. Moving the trust decision onto the server would turn end-to-end encryption, where only the two phones can read a message, into transport encryption with extra steps, where messages are protected on the wire but whoever runs the server holds the power. It would let the server quietly sit in the middle of every conversation, swapping keys and reading along, which is called a man-in-the-middle attack. So the decision stays on the phone, permanently.

## Gone is not the same as changed

The code also separates two cases that look alike but aren't. If a contact's key vanishes, meaning the directory suddenly hands back a blank where a key used to be, that's the server withholding it, since keys don't un-publish themselves, and the app still refuses to send. Only a key that is present and genuinely different gets re-pinned. Treating "gone" and "changed" the same way would have handed the server a withholding attack for free, because a blank key with nothing to re-pin would have pushed the app back towards sending without encryption.

I also matched WhatsApp's behaviour the same day. The error-red banner at the top of the chat disappeared completely, in favour of a quiet line in the conversation itself reading "Your security code with [name] changed". That line sits behind a setting that is off by default, and it's built as its own kind of message, so it never turns up as the preview in your chat list and never counts as unread. All of it reached testers in version 1.85.3 on 10 September.

> Moving the trust decision onto the server would turn end-to-end encryption into transport encryption with extra steps.

That said, the trade-off is plain. Re-pinning automatically means trusting a new key silently by default, which is a deliberate choice of ease over strictness, and it matches what WhatsApp does. Checking is left to the opt-in notice and to the option of comparing security codes from the chat menu. I'm comfortable defending that call, and I'm comfortable that the strictness is still there, one menu away, for anyone who wants it.

## Where the line still holds

The rule shifted once more for your own account. In version 1.85.4 on 5 October, each phone also began pinning its own account's key. A new key appearing in the directory for your own account now waits for you to confirm a reset, so a server can't add a device of its own to your account unnoticed. Your contacts' keys follow the calm notice, while your own key gets the strict check, since you're the one person who can always tell whether you reset it.

The quiet line has kept doing its job since then. When I made the recovery phrase optional in November, contacts of someone who set up again with just a password would see their security code change, exactly as after any reinstall. And when I swapped the underlying encryption library in December, I kept the account key in its original format, which meant the sixty digits two people had compared stayed exactly the same.
