Title: Server-side feature flags that work in ten seconds
Hook: An audit showed that most of my switches only hid a button in the app. Now the server refuses the request when a feature is switched off.

Some features in Rooster cost money on every use. I pay Google for the Gemini model on every question to the assistant and every transcribed call. I wanted to switch such a feature off in seconds, without releasing a new version of the app.

## How the switches work

I built feature flags on 26 October. They are named on and off switches in a small JSON file next to the server's data. The server reads the file again about every ten seconds, so a change needs no restart and drops no connections. Phones get the current list with a request they already make regularly. If the file is deleted, the defaults from the server's startup settings apply and everything is on.

A name that is missing from the file counts as on. This matters in three cases: an old server sends no switches, a new server names a feature the app does not know, or I make a typing mistake in the file. After a typing mistake the server keeps the last good version. I chose this so that an error in the file cannot remove a feature that works. The downside is that a new feature is on as soon as it ships, until someone adds it to the file and switches it off.

Chat AI has a switch of its own. I can pause the assistant, which is expensive, and leave translation on, which is cheap.

## The audit

Eleven days later, on 6 November, I checked which switches the server enforced. There were about four: AI in calls, Status, the organisation features and the official account.

The others only hid a button in the app. With the assistant, chat AI, routines or research switched off, anyone who had the app's key could still call the server and spend my money.

## Moving the check to the server

I fixed it the same morning with four changes in about twenty minutes. The server now builds one set of switches at startup and gives it to every route. The AI gateway, which passes requests on to Google, refuses any request whose switch is off and answers "feature off". Research and automatic titles refuse too, and the scheduler for routines stops.

Calls, cloud storage, stickers and Social had the same problem. With calls off, the server no longer gives out relay credentials and does not ring anyone. The relay carries audio and video when two phones cannot connect directly, and it is billed by the gigabyte. Ending a call always works. Cloud storage takes no new files but existing files can be read. Social takes no new posts or comments.

The app had gaps as well. It never read the switches for chat AI, calls, stickers and transcription, and there were two other ways to reach the assistant while it was off. Both are fixed, and the app now says "This is switched off right now."

## Test accounts

A second file lists test accounts per feature, so I can turn something on for a few people. It is a separate file because an older server build must still be able to read the main one after a rollback. A typing mistake in the testers file turns nothing on. I also set up my AI coding assistant so that it cannot write to the flag files unless I approve each change.

## Counting AI use

Since 26 October the server has also counted AI calls and bytes, per purpose and per day. Google bills by tokens, and the gateway cannot see them, because it passes each answer to the phone without reading it. Bytes are a rough measure, good enough to compare features and see which one is used most.
