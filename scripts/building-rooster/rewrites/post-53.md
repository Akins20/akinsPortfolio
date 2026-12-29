Title: Why I paused the OS-style home screen in Rooster
Hook: Space was a home screen with widgets, windows and an Ask bar. It was off by default and mostly repeated the chat list, so I paused it on 2 December.

On 21 October I asked myself how Rooster would feel as an operating system, with a style close to the iPhone's and an assistant that can control most of it. I built a prototype in the browser and called it Space. It had widgets for areas such as Personal, Work and Family, a bar that turns a sentence into a plan you approve, a strip with running jobs, floating windows, and a journal with undo.

## Version 1.87.0

I built it in the app on 23 October, in seven steps, as a mode you switch on in Settings.

The home screen had live widgets named Needs you, Next up, Assistant catch-up, Workspaces and Cloud. The Ask bar passed your words to the assistant, which asked before anything reached another person. The journal offered undo only for actions that can be undone. You could define your own Spaces as filters. The last parts were the floating windows, the backgrounds, a live island for calls, voice notes and downloads, and an edit mode for widgets.

Assistant, Tasks and Cloud could run in small windows, up to three at once. Social could not, because reels and the camera need the full screen.

I tried a clear glass look on the dock and the bar, similar to the iPhone's Liquid Glass. Text on it was hard to read, so I removed it and kept the blur behind the bar. The chosen background's colours applied across the app by that afternoon. I checked the text colours against the AA contrast standard and released it the same day.

## Looking at it again

On 5 November I reviewed Space and wrote a second proposal.

It was off by default and nothing in the app mentioned it, so almost nobody would see it. "Needs you" showed three unread chats, which the chat list already shows. It had no support for anything added since 1.87.0: Status, workspace announcements, missed calls, message requests, or contacts who had joined.

Keeping it optional had protected the normal app while I experimented. It also meant that useful parts were behind a switch, while its colours affected everyone.

The proposal was a screen called Today with three things: what needs you, who is around, and what comes next. It would be a normal tab with a ranked list and an action on each row. People in your Space would appear with their Status, and search would come before the assistant. The themes, windows and extra Spaces would be optional.

## Recording the prototype

To share the design I recorded the prototype as a video. It ran in headless Chromium, controlled by a script, and the frames went to ffmpeg. I added a portrait mode for watching on a phone.

A page without a visible window never fires `requestAnimationFrame`, so the entrance animations did not start. I started them with a forced layout and a timer.

One recording took 156 seconds and I thought the recorder was slow, so I built a faster mode. Then I added up the pauses in my script, which came to 152 seconds. I deleted the faster mode, and the recorder now prints the time when each scene starts.

## Now

Today has not been built, and I paused Space on 2 December. Its home screen, island and settings appear only if the server switches them on, and the default is off, even when the phone is offline. People who had Space on keep that setting.
