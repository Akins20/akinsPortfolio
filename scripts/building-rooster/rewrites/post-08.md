Title: Fixing unreadable messages caused by old phones
Hook: Messages stayed unreadable for two months because old phones were never removed from an account. Version 1.85.4 fixed that.

By early October I had a pile of encryption reports that did not make sense. People opened chats to see "This message can't be read on this device", or got stuck on device-approval screens that never cleared. Before writing any code, I wrote down one rule. The app had to either prevent an unreadable message or heal it on its own.

## How messages are locked to phones

In Rooster's end-to-end encryption, each phone holds a public and private key pair. Conversation keys rotate on every message through a ratchet, so stealing today's key cannot open yesterday's messages. Above individual phones sits an account key, a long-term signing key that belongs to the person. When a phone enrols, the account key signs its public key. Contacts check that signature before trusting the phone so the server cannot slip in a phone of its own.

## The August workaround

An audit on 6 August had already found the root cause. Signing out, reinstalling or moving to a new phone wiped the private account key, and the server only ever accepted the first account key it saw. The old phone stayed listed and signed in the directory, so contacts kept sealing messages to a dead device.

My August fix only gave people a reset. I added a "set up encryption again" option that retired every phone on the account and published a fresh account key. On 18 August I moved it out of the buried Devices screen so people could find it. That reset forced contacts to accept a new security code and left old messages permanently unreadable.

## The 5 October overhaul

In early October I ran a six-part audit across the system and collected 43 findings. Phones that left an account were never removed from the list, and reinstalled phones had no way to prove they belonged.

The overhaul shipped on 5 October in version 1.85.4, build 110, alongside server schema version 43. The server now keeps an encrypted copy of the account key, locked with the same master key as the backups. After a reinstall, the recovery phrase brings the account key back and the new phone can be signed without a reset. Enrolled phones also re-check their standing in the directory roughly every 10 minutes to catch drift quickly.

Sending and opening now return typed results: `Sealed`, `Plain` or `Refused`. `Plain` is only allowed when a contact has no pinned key on this phone, no keys and no device. Anything else that cannot be sealed is refused with an error.

The receive side now heals itself. When a message fails to open, the app retries the stored sealed copy and then sends a resend request to the sender's phones. A decline only counts once every live sender phone has checked, and only people in the chat when the message was sent may ask. Reseals have their own rate limit so a backlog cannot stall normal sends. Runs of unreadable messages collapse into one line.

On the server, a sweep retires any phone that has gone 45 days without keys. Its first run cleared 10 dead devices. Removing a phone now signs it out as well and requires it to enrol again as a new device. Account keys stay pinned on phones, so the server never decides trust.

## Second review and open items

A second review of the new code before release found 55 real issues. I fixed the critical one and every high before shipping 1.85.4. In the same release I tuned recovery-phrase hashing with Argon2id, a slow memory-hard function that resists brute force. It uses 32 MiB of memory over 3 passes. Chat backups became automatic every 12 hours, the previous snapshot is kept, and a backup never overwrites one it could not open.

Three limitations stayed open and documented at release. Associated data on the account copy of a message binds only the user's ID. Merging two backups on restore can bring back a message deleted just for yourself. Rotating the account key when you remove a device is still unsolved.

On 16 November the heal path gained one more case. People added late to a group can now make one automatic request for messages sent before they joined.
