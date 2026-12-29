Title: Stopping a malicious server from adding a ghost device
Hook: Hours after 1:1 encryption shipped on 3 August, a review showed a hostile server could add a hidden device. Signed account keys and SQLCipher fixed it.

On 3 August one-to-one chats became end-to-end encrypted. I tested three messages each way between two phones and checked that the server database held only sealed blobs. Groups were next, so that same day I ran an adversarial review on my group plan and asked what a hostile server could do. It found four breaks in the one-to-one code I had shipped hours earlier, plus four paths that bypassed encryption.

## The ghost device and three other flaws

The most serious break was what I called the ghost device. My app pinned each contact phone's public key by person and device number, and it trusted any unseen device number automatically as first contact. A hostile server could register an extra phone on your account with keys it made itself. Every contact's app would start sealing a copy of every message to that device with no prompt, because the server's directory was the only record of which phones belonged to whom.

The review found three more gaps. Decrypted messages sat in a plain SQLite database on the phone, so pulling app files off a handset exposed the whole history. Sealed first messages did not bind the sender's identity inside the ciphertext, so a replayed first message could open under a forged sender.

Prekeys also never rotated. Each phone published 100 single-use prekeys plus a signed prekey and a post-quantum prekey for offline first messages. Once the 100 single-use keys ran out, new chats fell back on the signed prekey created once at setup and kept forever. Seizing a phone later would recover every fallback conversation from its first message, and groups drain that pool fast.

## Fixes shipped on 3 August

Four send paths also bypassed encryption. Notification quick replies and two assistant tools called the network directly and sent plaintext into encrypted chats, while scheduled messages gave the server plaintext to hold until later. I moved the guard into the single central send function so it refuses plaintext in any chat known to be encrypted. That fix went out in version 1.51.0.

Next I added prekey rotation. Signed and post-quantum prekeys now rotate every 2 days, and old private halves are deleted after 30 days so a sender with yesterday's directory can still deliver. While building this I caught a quirk: the directory only accepted key numbers strictly higher than the one it held and reported success when it rejected a lower one. Random key numbers would have dropped half of every rotation, so they now count up from a random starting point.

To close the ghost device, each account got a long-term signing key that signs every enrolled phone's public key. Contacts check those signatures and skip unsigned devices, while the server stores signatures without checking them so trust stays on phones. Each contact's account key is pinned via trust on first use. I also built an approval screen for a second phone and tested it on a second emulator, which showed "Not approved. It cannot read your messages" until a tap approved it.

Last, I moved local message storage onto SQLCipher, an encrypted version of SQLite. On the first migration run, the export step and the database library derived slightly different keys and wrote a file nothing could open. The code then deleted the plain database after a success log line and wiped a test phone's history. The migrator now opens and reads the encrypted file before deleting the old one.

## The rollout order after 3 August

The review set the order for the rest of the encryption work. Account-key signatures would control whether a chat shows a lock icon. I would not use sender keys for groups. Local storage moved to SQLCipher first, and groups came last, with media encryption and the lock icon after that.

I held off calling group chats end-to-end encrypted until trust and media encryption were finished. Reactions, poll votes, read receipts, typing indicators and call signalling stayed readable by the server. Binding the sender inside 1:1 messages stayed open longer, and groups got that check in late October before 1:1 chats did.

The sequence held through content-key fan-out on 29 October. While tidying old prekey records on 27 October, I noticed two planning documents still listed prekey rotation as unfinished and updated both to point to the 3 August commit.
