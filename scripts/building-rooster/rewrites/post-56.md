Title: Rebuilding Rooster's chat screen before open testing
Hook: I gave the chat screen 3 out of 10 next to WhatsApp. Version 1.86.0 got a new composer, emoji panel, photo editor and list behaviour.

At the start of October, Google Play had approved Rooster for production and open testing was about to begin. I put the chat screen next to WhatsApp and Telegram, which my testers use every day, and gave it 3 out of 10.

The text was too small and the layout cramped. The typing box looked old, nothing was animated, and the emoji picker was generic. Photos could not be edited before sending, and new messages did not scroll into view. The app worked, but I did not release that build to testers.

## Splitting a file of 12,700 lines

Almost all of the messenger was in `RoosterScreen.kt`. On 6 October the first commit split it into about twenty files, one per feature, with no change in behaviour.

## The message list and composer

The list was anchored at the top, so the keyboard covered the newest messages. With Compose's `reverseLayout` the list now starts at the bottom, and the last message stays visible when the keyboard opens or older messages load.

The typing area became one enclosed box with touch targets of 48dp, about the width of a fingertip. Attachments open as a sheet with large tiles, the send button changes shape and vibrates briefly, and message text is 16sp.

The emoji panel has the full Unicode 16 set, generated into a file called `emoji.tsv`, with categories, recent emoji, skin tones on a long press, and search. The new photo editor can crop, rotate, filter, draw, and add text and stickers. The photo viewer moves one photo per swipe.

## The composer moved by one frame

The emoji panel must be as tall as the keyboard, or the typing box jumps when you switch between them. I first calculated the height during composition, when Compose describes the screen. That runs one frame behind the keyboard, so the box dipped for about a sixtieth of a second.

I moved the calculation to the layout pass, in a modifier called `Modifier.keyboardSlot`. It takes the keyboard's full height and subtracts the part already on screen. I checked it frame by frame on the emulator, and the box stayed on the same row of pixels in both directions.

On 12 November the problem came back, after I made the tab bar float. The screen no longer made room for the keyboard itself, and part of the code again read its height during composition. The slot now holds the keyboard's full space.

## Colours in dark mode

I had used the deep version of each accent colour for buttons and links. On a dark background a deep indigo button is almost invisible. The deep colour is now used only in sent bubbles, through `SentBubbleTheme`, and buttons and links use a bright one.

I measured the contrast of every text and background pair. The accessibility standard asks for 4.5:1, and most pairs were above 6:1.

I also added faint line patterns behind chats, with Grid as the default, and lowered them from 7 to 5.5 percent after seeing them on a phone. Testers later complained about that pattern, and I removed it in December.

## Release

All of this went out on 6 October as version 1.86.0, build 111, for open testing. I had decided to finish more work before the next bundle, so 1.87.0 came seventeen days later, on 23 October. In between, testers used a version older than the one on my computer.
