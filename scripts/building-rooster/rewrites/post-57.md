Title: Why chats looked dusty only on phones with old settings
Hook: Old patterns and colour washes were saved on users' phones, so a new install looked clean. Three one-time migrations removed them.

A tester kept reporting that chats looked dusty, as if there were a grey film behind the messages. On my emulator the background was pure white in light mode and pure black in dark mode.

## The default pattern

On 6 October I had added line patterns behind chats, named Grid, Rays, Stars and Doodles. Grid was the default: a fine grid with a small cross at each intersection, at 5.5 percent strength in light mode and 6.5 in dark. That faint, it looks like dust.

On 12 October my design review tool had already reported the pattern running through the voice recorder's waveform. In November I limited it to chats without a wallpaper.

On 1 December I made "no pattern" the default. Grid was already saved on many phones, so I added a migration that resets the chat wallpaper and pattern once. It stores a key when it is done, so it never runs twice. An older sync feature had also put a beige wash called Sand on phones that had never chosen it. I removed that too.

## Two more saved layers

The next day it still looked dusty on every accent colour, and in dark mode.

The first cause was the background of Space, Rooster's optional home screen. Since October its picture could apply to Space, to Space and chats, or everywhere. On my test account, a gradient with a moon was set to everywhere, and it lay under every chat.

The second was a store called `chat_looks`, where each chat keeps its own colour and pattern. My first migration had not touched it.

A new install has neither, which is why the emulator looked fine.

On 2 December I added two migrations. `plain_conversations_2026_12b` limits the Space background to Space, and `washes_cleared_2026_12` removes colour washes and patterns from each chat while keeping any photo the person had chosen. A test covers a chat with a slate wash, a star pattern and a photo; only the photo is left.

## Changing saved settings

I normally change a default and leave people's saved settings alone. Here that would have left the dust on every existing phone. Most of the washes had come from defaults and syncing, so I reset them. Photos were clearly chosen, so they stayed. Anyone who wants a colour or pattern can set it again in Chats settings.

The sync feature caused one more fault. On 1 December I changed my profile photo and the app's theme changed with it, because refreshing the profile brought back an accent and a wallpaper from October. The look no longer syncs between devices, and every accent uses the same neutral greys and whites.

## The rule since then

Backgrounds, text, sheets and menus are never tinted by an accent, a picture or a sync. The chat background is plain black or white unless the person changes it.

I also no longer trust a new install alone. For problems with saved settings I test on an account that has been used for months.
