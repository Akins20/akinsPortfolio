Title: Push notifications on iPhone for an encrypted chat app
Hook: Data-only pushes are delayed or dropped on iPhone. I added APNs, PushKit and an extension that decrypts messages without locking the database.

When I started the iPhone version of Rooster in early December, the server already sent notifications to Android phones through Firebase Cloud Messaging. They were data-only messages: the app receives the data and decides what to show. On an iPhone these count as silent background pushes. Apple limits them and drops some, so a message could arrive minutes late or never.

## Sending through Apple

Since 4 December each device has told the server its platform. An iPhone registers two tokens, one for APNs, Apple's normal push service, and one for PushKit, which is for incoming calls. The server talks to APNs directly and signs in with a short-lived token made from Apple's key.

The server now sends a separate push type for each job. Messages are visible alerts. The server cannot read them, because they are end-to-end encrypted, so a small program on the phone, the Notification Service Extension, decrypts the message and puts the text in.

Calls use PushKit, which makes the phone ring and which Firebase cannot send.

Background pushes are used for things that can wait, such as a chat read on another phone, a removed reaction or a call that ended.

Posts from the official Rooster account go to a Firebase topic on Android. iPhones cannot join one, so the server sends them one by one and skips people who have muted the chat.

## 0xdead10cc

The extension runs as its own process and shares files with the app through a folder called an App Group container. If a process is suspended while it holds a lock on a file in that folder, iOS ends it with the code 0xdead10cc. SQLite holds locks while a connection is open, especially in WAL mode, where reads and writes overlap. An app that keeps its message database in that folder can be killed at any time.

So the message database stays outside that folder. Only the identity store, a small database with the phone's encryption keys and sessions, is in the shared folder. It is opened for one decryption, under a file lock that app and extension both respect, and closed again.

The extension writes each decrypted message to a small sealed file, and the app collects these files the next time it runs. The extension is capped at about 24 MB of memory.

The files are also needed because of how the encryption works. The key changes with every message, so a message can be opened only once. If the extension has opened it, the app must use that result.

## HEIC photos and HDR video

iPhones record 10-bit HDR video in HEVC and save photos as HEIC. At first I converted video to 8-bit H.264, which nearly every phone can play, and noted two gaps: HDR colours could look flat, and the server could not read HEIC.

Both were closed within an hour. The server converts HEIC, HEIF and AVIF photos with libheif, or ffmpeg as a fallback, and converts HDR video to standard colours. I tested this with ffmpeg 8.0.1, libheif 1.21 and a HEIC photo made on a Mac. It went to the staging server the same day and stayed off until Apple's keys were set.

## The missing token

The iPhone app never sent its token to the server, so no push could arrive. I found that ten days later and fixed it on 14 December. Tapping a notification also did nothing, because the app did not read the field that names the chat.

I built the extension the same day. It reads the sign-in details from the shared folder, opens the identity store under the lock, loads the chat, decrypts the one message and shows its text. If that takes more than 20 seconds, the server's placeholder stays. PushKit followed in the afternoon, so a locked iPhone can ring.

The simulator does not run the extension for test pushes and has no connection to Apple's push service. The last test needs a real iPhone, a signed build and Apple's key on the server, and I had not done it when I wrote this.
