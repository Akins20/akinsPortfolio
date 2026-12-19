Hook: Workspace had grown into one crowded tab, and the ask was to make it a second mode of the whole app, where one tap flips the bottom bar and every screen into work. I didn't want to guess where that tap should live, so I built five versions and scored them first.

By the end of November, everything to do with organisations lived inside a single Workspace tab, and it had become crowded, with teams, channels, files, pages, people and the org chart all competing for the same small screen. What I wanted was closer to Discord, where a narrow rail down the side holds a round badge for each community, and each screen does one job. I also wanted it to stay one app, rather than splitting work into a separate download, and I wanted switching between personal and work to lose nothing, so that a half-typed message would still be there when you came back.

On 30 November I wrote a plan for it and built a clickable prototype, a mock version of the app that runs in a web browser, so I could try the ideas with my thumb before writing any real code.

## Five doors, scored out of forty

The hardest question was the way in, because a mode you can't find is a mode nobody uses. So I built five candidates in the prototype and scored each one out of 40 on six things. Those were how many steps it took, how easy it was to reach with one thumb, whether a first-timer would find it, how safe it was from accidental taps, whether it clashed with other gestures, and how much room it left in the bottom bar. Steps and reach counted double, since being close to the main screen mattered more than anything else.

A key in the bottom bar won with 37. A row in the Apps screen came next with 34, holding the You tab scored 33, a pill at the top of the screen 31, swiping along the bar 30, and pulling down on the title only 20. The pill at the top is where several big apps put their account switcher, but it's the hardest place to reach on a large phone, and in the prototype it squeezed the title until a long organisation name was cut off halfway.

So the design became a key in the bar. Tapping it takes you into the organisation you were last in, while holding it opens a sheet listing every place you could switch to. Inside Workspace, the rail on the left holds a badge for each organisation, so switching between them is one tap, and getting back to personal is either the chat mark on the rail or the phone's ordinary Back gesture.

I was open about where those ideas came from. Airbnb changes the whole bar when you switch to hosting, and Revolut treats the name of the place you're in as a door. Instagram lets you hold to switch accounts, Slack switches you right where you are, Discord has the rail, and Microsoft Teams opens the right mode when you tap a notification. None of them did quite what I needed, but each of them had solved one piece of it.

{{screenshot}}

## Every place keeps its own trail

The part I cared about most was memory. In the app, each place, meaning Personal plus one for every organisation you belong to, keeps its own stack of screens, the way a browser tab keeps its own history, along with a snapshot of its back trail. When you switch away, that stack is parked, and when you switch back it's restored exactly as you left it, down to a half-written draft. Switching itself isn't counted as a step on the back trail, so pressing Back after a switch doesn't bounce you between places.

## Building around the giants

That said, the code I was building on had real problems, and I wrote them into the plan rather than pretending otherwise. One file that draws the app's outer frame was 1,911 lines, most of it a single enormous composable, which is the name for a piece of screen built in Android's modern UI toolkit. The main view model, the code that holds the app's data for its screens, had grown to 9,633 lines. Some functions were close to a hard limit in D8, the tool that turns my code into what actually runs on the phone. It can only give a function 245 registers, which are small slots for holding values while it works, and I keep a script that checks it. So the rule was that all new logic goes into new files, with only short hand-offs from the big ones, and nothing gets bolted onto the giants.

The prototype caught two problems before any of that code existed. One was a touch trap, where a "swallow the next click" flag, set after a drag so that the drag wouldn't count as a tap, was eating the next real tap instead, because on a touch screen no click follows a drag at all. The other was colour. The label on the selected tab used a shade that only managed 3.8 to 1 contrast against the light bar on one accent and 2.65 to 1 on another, which falls short of AA, the accessibility standard for how readable text must be. I fixed that across the whole app as part of this work.

## Server first, then everyone

So I built it server first. The server learned to send a few extra fields in its lists, to include paused memberships, to back each organisation's logo, and to tag pushes from channels with their workspace. All of it sat behind a new switch called workspaceMode that could turn the mode on per account. That afternoon the app started coming in, in phases, with places and their parked stacks, the new bar with its key, the Home screen with its rail, and then the Inbox, Activity and You tabs.

By the next morning I'd added the last touches, including the fix for the tab colours, and around midday on 1 December I removed the switch entirely. I wanted the new Workspace to be the fixed default for everyone, rather than something the server had to turn on account by account, so the mode has been on for everyone since 1 December, the same day it was finished.

Two compromises went out with it. In this first version, Inbox and Activity only show what the phone already holds, while a richer history kept by the server was left for later. And the top of the rail, where your chats sat, was the hardest spot to reach one-handed. My plan was to lean on the Back gesture and to watch how people actually left Workspace before deciding whether to move chats to the bottom of the rail, but I didn't end up waiting for the numbers. On 14 December I swapped them round, putting Inbox in that top circle and moving Chats down into the bar, where it's one tap from anywhere in Workspace.

The prototype itself had been checked in both themes, all three accent colours, a narrow 360-wide screen with large text, and 231 rendered screens, with every pair of text colours passing AA. The Back gesture still takes you home from any Workspace screen, which was the answer to the reach problem from the start.
