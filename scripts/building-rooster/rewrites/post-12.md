Hook: I reinstalled the app on a real phone, set up encryption again, and every message in every chat turned into the same grey line. Nothing was broken, which was worse, because the messages were simply gone.

On 4 September I did something ordinary people do all the time. I uninstalled the app from a physical Android phone, installed it again, signed in and set up encryption once more, and then every message in every chat read "This message can't be read on this device". A fortnight earlier I'd made the "set up encryption again" button easy to find, precisely so that people stuck with unreadable messages had a way out, and here I was using it and getting a phone full of locked bubbles as my reward.

## Why the reset couldn't help

My first thought was that the reset flow had a bug, but it didn't. A quick search of the codebase confirmed what the real problem was, which was that there was no chat backup anywhere in it.

To see why that mattered so much, it helps to know where everything lives. The app keeps your messages in an encrypted database on the phone, and it keeps your encryption keys, the secrets that open messages sealed for you, in a special folder that Android never backs up or copies to another phone. That's deliberate, because a key that can be copied can be stolen, but it means uninstalling wipes both the messages and the keys at once.

On reinstall, the app downloads your history from the server again. The server, though, only ever held sealed copies, each one locked to keys that had just been destroyed, so the brand new keys on the phone opened none of them. My own sent messages were worse off still. A phone isn't one of the recipients of its own message, so there's no sealed copy addressed to the sender at all, and the only readable version of what I'd written had lived in that local database, which was now gone. In other words, I had built exactly what Signal is without a backup.

## A backup the server can't read

So I built the first phase of a fix the same day, an encrypted chat backup. The hard part with any backup in an end-to-end app is that the server mustn't be able to read it, which means it has to be locked with a key the person controls. I rooted it in the cloud master key, the one secret the app already had that could survive a reinstall, either through a recovery code the person writes down or by being passed securely from another phone on the same account.

The backup carries the message tables, but only the rows that were confirmed and readable, leaving out messages still waiting to send and ones that had never been opened. Alongside them goes a narrow set of security records, such as the keys that open old photos, the flags that stop a chat being quietly downgraded to unencrypted, and the trust pins that let the app notice when a contact's key changes. It never carries the phone's own identity keys or the session records, which track the ever-changing lock on each conversation. Restoring those would effectively clone a phone or knock it out of step with everyone it talks to.

The whole snapshot is sealed under the master key and uploaded as a cloud file, kept apart from the 200 MB allowance for chat attachments. The server, at schema version 41, stores only a pointer to it. I also had to teach the server's cleanup job, which deletes stray uploads, to count chat backups as wanted, or every snapshot would have been swept away after 24 hours.

There's a trade-off baked into keeping all this end-to-end. A backup can only be restored after a reinstall if the account has a recovery code or another phone that can pass the key along, and otherwise the master key dies with the app. Nothing on the server could help, because a server that could help would be a server that could read your data. Automatic scheduling, and making people set up a recovery code before their first backup, I put off to a second phase.

## The six characters underneath

Manual backup and restore worked on the phone that same day, and it went out to testers in version 1.85.3 on 10 September. What I glossed over at the time was the code protecting that master key. Back on 20 August I'd shrunk the cloud drive's recovery code from thirty characters to six, a product decision I took knowing that six characters is only about thirty bits, which a determined attacker holding the locked copy could crack offline. The chat backup had quietly inherited that weakness.

By early October I'd stopped being comfortable with that. In version 1.85.4 on 5 October, backups moved under a new history root, a separate key that no six-character code had ever protected, wrapped instead by the recovery phrase through Argon2id. Argon2id is a deliberately slow and memory-hungry way of turning a phrase into a key, so that each guess costs an attacker real time and hardware. The same release made backups automatic, every 12 hours with the previous snapshot kept, and it made sure a backup never writes over one it couldn't open.

## Telling the truth on the backup screen

Even then, the words on screen lagged behind the code. On 16 October I rewrote the Chat backup page, because the old copy promised that chats were "backed up automatically" and encrypted so only you could open them, neither of which fairly described what was happening. Worse, it promised recovery after losing every phone, right under a row reading "Not set" for the recovery phrase. Now, with no phrase, it says plainly that only a phone you already use can bring the chats back.

After that the work turned practical. Restores began landing the newest messages first, in batches, so a person sees their latest conversations right away, and reinstall onboarding learned to restore on its own, so the common case no longer depends on anyone remembering to press a button. On 17 December backups started running in pages, with a size and a percentage on screen in place of a spinner that could go on loading forever.
