Title: Designing Workspace as a second mode of the app
Hook: I scored five ways into Workspace with a prototype and chose a key in the bottom bar. It has been on for every Rooster user since 1 December.

By the end of November, everything for organisations was in one Workspace tab: teams, channels, files, pages, people and the org chart. I wanted a second mode of the app, similar to Discord, with a narrow rail of round badges and one task per screen. Switching between personal and work should lose nothing, not even a half-written message.

On 30 November I wrote the plan and built a clickable prototype for the browser.

## Choosing the way in

I built five versions and scored each out of 40 on six points: number of steps, reach with one thumb, how easily a new user finds it, accidental taps, conflicts with other gestures, and space in the bottom bar. Steps and reach counted double.

A key in the bottom bar got 37 points. A row in the Apps screen got 34, holding the You tab 33, a pill at the top 31, swiping along the bar 30, and pulling down the title 20. The pill is what several large apps use. On a big phone it is hard to reach, and in the prototype it cut off long organisation names.

Tapping the key opens the organisation you used last, and holding it lists all of them. Inside Workspace the rail has a badge per organisation, and you leave with the chat icon on the rail or with Android's Back gesture.

Several of these ideas come from other apps. Airbnb changes the bottom bar for hosts, Revolut uses the name of the account as a button, Instagram switches accounts on a long press, and Slack switches in place. The rail is Discord's, and Microsoft Teams opens the right mode from a notification.

{{screenshot}}

## A separate history per place

Personal and each organisation have their own stack of screens and their own back history. When you switch, the app saves your current stack and restores the other, along with any drafts. Switching is not a step in the history, so Back does not move you between places.

## Large files

The code I had to extend was already too big. The file for the app's outer frame had 1,911 lines, most of them in one composable. The main view model had 9,633. D8, the tool that converts the code for Android, handles at most 245 registers per function, and some functions were close to that. A script checks this now. New logic went into new files, with short calls from the old ones.

## What the prototype showed

After a drag, the prototype ignored the next click, so that the drag would not count as a tap. On a touch screen no click follows a drag, so it ignored the next real tap.

The label of the selected tab had a contrast of 3.8 to 1 on one accent colour and 2.65 to 1 on another. The AA standard for readable text asks for more, so I changed the colours across the app.

I checked the prototype in both themes, with three accent colours, and on a screen 360 wide with large text. That made 231 screens, and all text passed AA.

## Building it

The server came first. It now sends the extra fields for the lists, includes paused memberships, stores a logo per organisation, and marks channel notifications with their workspace. A switch called `workspaceMode` turned the mode on per account.

The app followed the same afternoon with the separate histories, the bar with its key, Home with the rail, and the Inbox, Activity and You tabs. Around midday on 1 December I removed the switch, and Workspace became the default for everyone.

Inbox and Activity show only what is stored on the phone. A longer history from the server is planned.

The top of the rail held the way back to chats and was hard to reach with one hand. On 14 December I moved Chats into the bottom bar and put Inbox at the top of the rail.
