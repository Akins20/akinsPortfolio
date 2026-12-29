Title: Stopping Android Auto Backup from leaking chat media
Hook: Moving chat media out of cache on 23 November exposed it to Android Auto Backup. Both rule files now list what may leave, and a test checks them.

On 7 December I audited what Rooster sends to Android Auto Backup. Decrypted photos, videos, voice notes and documents from end-to-end encrypted chats were going into Google's cloud backup and into phone-to-phone transfers. The leak came from a rule I had written in July before encryption existed.

## The July deny-list

Android Auto Backup copies an app's files to the user's Google account so a new phone picks up where the old one stopped. On 31 July, before Rooster had end-to-end encryption, Auto Backup was on with no rules. It backed up everything to Google Drive by default. That included the plaintext message database, the sign-in token and the app-lock check.

I fixed that on 31 July with deny-list rules that excluded databases and credentials. Ordinary preferences like accent colour and text size still travelled across phones. Because a deny-list backs up every file not on it, any folder created later leaves the phone unless someone adds it to the list.

## What changed on 23 November

On 23 November I moved decrypted chat media out of Android's cache directory into the app's private files folder. Android empties cache directories when space runs low or when someone taps Clear cache, which had forced testers to download videos over and over. I kept each photo's small preview beside it, because in an encrypted chat the preview is the photo.

I did not add the new folder to Android's two backup rule files, one for Android 8 to 11 and one for Android 12 and newer. Under the July deny-lists, the folder backed up for two weeks. On the emulator, the test account already had 33 MB of plaintext media in its backup. Android Auto Backup caps each app at 25 MB and stops backing up anything once over that cap. Even that account's settings had stopped being saved.

Checking the rest of private storage turned up more exposed data. Call recordings were included, along with copies waiting in the cloud-upload queue. The in-app browser's data folder was in there too, holding its tabs, cookies and sign-ins, along with broadcast lists and an assistant queue that could replay after a restore.

## Allow-lists and `BackupRulesTest`

On 7 December I turned both rule files into allow-lists. Nothing now leaves the phone unless it is named. Google's cloud backup carries only four named settings files. It also sets `disableIfNoEncryptionCapabilities`, so no backup runs unless the phone's screen-lock encryption is enabled. A direct transfer between two phones also carries the user's look settings and stickers, because that copy never touches a cloud server.

With an allow-list, a new preference will not back up until someone adds it. That is safer than letting a new folder leak plaintext media.

I also added `BackupRulesTest`. It scans the Android code and the shared code for every preferences file and private storage folder, and fails the build if any path is unclassified. Each one must be marked as backed up or kept on the phone. The change merged to main on 7 December and shipped in version 1.98.0 on 8 December.

I could not inspect a real backup payload on a device. Reading backup archives needs root access, and Google Play emulator images block root. `BackupRulesTest` is therefore the guard keeping private folders off Google's servers.
