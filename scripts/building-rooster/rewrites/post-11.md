Hook: The whole point of the encryption was to keep readable messages off other people's servers. A backup audit in December found decrypted photos and voice notes being copied quietly into Google's cloud, and the door they went through was one I had built myself in July.

On 7 December I sat down to audit exactly what leaves the phone through Android's own backup. I found that decrypted media from end-to-end encrypted chats was being copied into Google's cloud backup, and into the transfer that runs when you move to a new phone. End-to-end encryption means a message is locked on the sender's phone and only opened on the recipient's, so the servers in between never see the contents. Those photos and voice notes were precisely the plain, readable material the encryption exists to keep off servers, and they were leaving through a side door.

## A rule written in July

To see how that happened, you have to go back to 31 July, before the app had any end-to-end encryption at all. Android has a feature called Auto Backup, which copies an app's files to the person's Google account so that a new phone can pick up where the old one left off. My app had it switched on with no rules attached, and Auto Backup takes everything by default. So the database holding every received message in plain text was being copied to Google Drive, along with the sign-in token and the check for the app lock.

I fixed that the same day by writing rules that excluded the databases and the credentials, while ordinary preferences such as an accent colour or a text size still travelled, since losing those would punish somebody for changing phones. That was the right call for the moment, but it set up a rule written as a deny-list, which is a list of things that must never be backed up, with everything else allowed. A deny-list works like a bouncer holding a list of banned names, so anyone who isn't on it walks straight in, including people who didn't exist when the list was written.

## The move that slipped through

On 23 November I moved the folder of decrypted chat media to a new home. Received photos, videos, voice notes and documents had lived in the cache, a scratch area that Android empties whenever the phone runs short of space or someone presses Clear cache, and testers had noticed videos downloading again and again because of it. So I moved them into the app's own files, where they'd stay until the person cleared them, and I even kept each photo's small preview beside it, because in an encrypted chat the preview is the photo.

What I didn't do was add the new folder to the backup rules. There are two rule files, one for phones running Android 8 to 11 and one for Android 12 and newer, because Google changed the format in between, and both were deny-lists. Under a deny-list every new folder is backed up by default, which is exactly how this one slipped through, and it sat there for two weeks before I noticed. On the emulator, the pretend phone I test on, the test account already had 33 MB of plain media sitting in its backup. Auto Backup has a 25 MB cap per app, and going over it doesn't trim the backup, it silently stops the whole thing, so even that account's settings had stopped being saved.

Once I was looking, the same audit kept finding more. Call recordings were included, and so were the copies waiting in the cloud-upload queue. The in-app browser's data folder was in there too, holding its tabs, cookies and sign-ins, along with broadcast lists and a queue for the assistant that a restored phone could have answered a second time.

## Turning the list around

I fixed it the same day by converting both rule files into allow-lists, which back up only the things named on them and nothing else, so the bouncer now holds a guest list instead. Google's cloud backup carries four named settings files, and it waits until the phone's screen lock encryption is in place, through a setting called `disableIfNoEncryptionCapabilities`, so a backup is never made without the phone's own encryption behind it. A direct transfer from one phone to another also carries the person's chosen look and their stickers, since that copy never touches a server.

The part I trust most, though, is the test I added. BackupRulesTest scans the app's code and the shared code for every preferences file and every folder the app opens in its private storage, and it fails the build if any of them hasn't been explicitly classified as either backed up or kept on the phone. A new store can no longer leave the phone by default, because the build won't pass until someone has made a decision about it. The change went to the main branch on 7 December and shipped in version 1.98.0 the next day.

That said, I took on a cost with my eyes open. With an allow-list, any genuinely new setting has to be added by hand or it won't be backed up at all, and someone moving phones might find a preference reset to its default. I'd much rather a new setting silently fail to back up than a new folder silently leak plain text, because one of those failures costs a moment of annoyance and the other undoes the reason the encryption exists.

## What I couldn't check

To be fair about how far I've verified this, I couldn't confirm it on a phone. Reading what's actually inside a real backup needs root access, meaning full control over the phone's operating system, and the Google Play emulator image I test on deliberately doesn't allow it. So the guard I'm relying on here is the test rather than a device check, which is why I made the test strict enough to fail on anything it doesn't recognise.

Looking back, the July fix and the December fix were the same instinct, keeping plain text off servers, written two different ways. The first one listed what to keep out, and four months later a folder that didn't exist in July walked straight past it.
