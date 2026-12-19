Hook: A tester kept telling me the chats looked dusty, while on my emulator every background was pure white or pure black. For a while I was sure the complaint was about taste rather than a bug, and it took two days and two fixes to learn that the dust lived somewhere my test phone had never been.

The complaint was simple and it wouldn't go away. Conversations looked dusty, as if a faint grey film had settled over the space behind the messages, and it kept coming back even after I'd supposedly cleaned up the chat wallpaper. The trouble was that I couldn't see it. My emulator, which is a pretend phone running on my computer, showed the chat background as pure white in light mode and pure black in dark mode. Nothing reproduced, and for a while it read like a difference of opinion rather than a defect.

## Where the dust came from

Some of it was my own doing from two months earlier. On 6 October, during the big presentation rebuild, I'd added quiet line patterns that could sit behind a conversation, with names like Grid, Rays, Stars and Doodles, and I made Grid the default for everyone. It drew a fine grid with a tiny cross at every intersection, first at 7 percent strength and then, after I looked at it on a real phone, at 5.5 percent in light mode and 6.5 in dark, so that text kept its contrast. Contrast here just means how clearly the words stand out from what's behind them.

At that strength a grid doesn't read as a grid. It reads as dust, a thin speckled haze over the whole conversation, which is exactly what the tester had been describing. The pattern had already caused trouble once, since my own design critic found it running straight through the voice recorder's waveform on 12 October, and in November I'd limited it to chats without a wallpaper. I never questioned the default itself.

So on 1 December I finally removed it. No pattern became the default, and because people who had installed the app earlier already had Grid saved on their phones, I added a migration to reset each phone's chat wallpaper and pattern once. A migration, in this sense, is a small piece of code that runs a single time after an update to tidy up stored settings, and it remembers that it has run by writing a key, a sort of "done" sticker, so it never runs again. While I was there I found something else in the same settings. An older feature that synced your look between your devices had carried a beige wash called Sand from October onto phones that had never chosen it. That went too, and I thought I was done.

## Still dusty, on every accent

The next day I looked again, and it was still dusty, on every accent colour and in dark mode too. This was the point where testing on a clean emulator finally cost me, because the real cause was two layers of saved state that only exist on a device somebody has been living in.

The first layer was the Space look. Space is the app's home screen, and back in October I'd let people pick one background picture with a scope, so it could cover Space only, Space and chats, or everywhere. On my own test account the background, a gradient with a moon that I'd picked on 23 October, had been set to reach every screen, and wherever it reached it became the ground under every conversation, drawn with no softening wash over it. The second layer was the per-chat looks, a separate store called chat_looks where each conversation could keep its own colour wash and pattern, and none of those had ever been reset by my first migration.

A fresh install had neither of those layers, so a fresh install always looked perfect, and that's why my emulator kept showing me pure white and pure black. It had no history, and the bug lived entirely in history.

So on 2 December I wrote two more one-time migrations. The first, keyed as `plain_conversations_2026_12b`, pulled the Space look back to the Space home screen only, so it no longer reached under chats. The second, `washes_cleared_2026_12`, stripped the colour washes and patterns from every per-chat look, while deliberately keeping any real photo that someone had chosen as a chat's wallpaper. I wrote a test for exactly that case, a chat with a slate wash, a star pattern and a photo, which comes out the other side with only its photo. After that the backgrounds were clean on every accent.

## Resetting what people had saved

I don't like this kind of fix, and I want to be honest about why I chose it anyway. Normally, when a default is wrong, you change the default and leave existing choices alone, because people's saved settings belong to them. Here that would have left every existing user dusty forever, since the dust was sitting in their saved settings rather than in the default.

So I accepted one-time resets of stored looks, which wipe what had accumulated on real phones. The line I drew was between choices that were clearly deliberate, like a photo someone picked for a chat, and washes that had mostly drifted in from defaults and old syncing. The photos stayed, the washes went, and anyone who really wanted a colour or a pattern could pick it again in Chats settings.

The same week I found the sync side of the problem in a louder form. On 1 December, after I changed my own profile photo, the whole theme of the app switched, because refreshing the profile had pulled an October accent and wallpaper back from my account's synced settings and laid them over the phone's own. So the look stopped syncing between devices altogether, and I fixed every accent so it sits on the same neutral greys and whites, keeping only its own highlights.

## A rule for the ground

What came out of those two days is a rule I now apply to every screen. The ground, meaning the base surface everything sits on, along with the wells that hold content, the text and the raised surfaces like sheets and menus, must never be tinted by an accent, a picture or a sync. The chat ground is plain black or white by default, and patterns and colours are strictly something a person turns on for themselves.

The other thing I took away is less a rule than a suspicion. A clean test device proves nothing about what a real person's phone has collected over months of updates, and the ugliest bugs live in that sediment rather than in the default path. My emulator showed pure white throughout, and it was telling the truth about a phone nobody had ever used.
