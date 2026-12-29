Title: Three deploys that reported success and changed nothing
Hook: Three times my deploy script shipped the wrong program or an old build. I now confirm each deploy by its behaviour or its build fingerprint.

On 8 December I fixed a bug in Social, the part of Rooster with the Feed, posts and Explore. I ran my usual deploy script and it reported success. The bug was still there, and the restart had disconnected every phone.

## Two programs, two scripts

The server consists of two programs that are built separately: the messenger, with chats, calls and accounts, and Social, with the Feed, posts, Explore and video conversion.

My usual script builds the messenger only. Go can list every package a program depends on, and the messenger's list has no Social code in it. Social has its own deploy script, and I had not used it.

The build passed, the copy worked, the service came back, and the health check answered. All of that was correct for the messenger.

## 17 July: a file with a different name

The AI gateway passes the app's AI requests to Google. Its service started one file, and my build produced a file with another name. The new program was copied next to the running one, so after the restart the old one ran again.

The new file was on the server with the right checksum and time, so I thought the fix was live. I then spent a full round of debugging on a fix that had never run.

## 12 August: an old build

This time the deploy script itself was wrong. It built the program into a temporary folder. On Windows, the compiler and the copy tool read that folder's path differently. The new program was written to one place, and an old one was uploaded from another. The script now builds into a folder inside the project, which both tools read the same way. That change went in together with a search feature.

## How I check a deploy now

The service status only confirms that a binary is running, even when it is yesterday's build or the wrong program.

I confirm a deploy in one of two ways. I look at the behaviour the change was meant to affect, with a check that the old build would fail. Or I compare the fingerprint of the running program with the one I built. Before deploying, I look up which program the changed code belongs to.

Part of this is automatic now. Since December every build has carried the commit it came from, and the health check returns it. On 10 December the main script also started to refuse commits that are not on GitHub.

Social still has the older, simpler deploy script. The messenger got a safer one in late November, and I have not moved Social to it yet.
