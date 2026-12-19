Hook: The week Google Play approved my app for production, I put its chat screen next to WhatsApp and scored it 3 out of 10. So instead of shipping the approved build, I rebuilt how it looked.

At the start of October I finally had the green light I'd been working towards, because Play had approved the app for production and open testing, where anyone can join, was about to begin. The build in front of me worked, and I could have sent it out as it was. Instead I opened the chat screen beside WhatsApp and Telegram, the apps every one of my testers already uses every day, and wrote down what I saw. The text was too small, everything was cramped, the box you type into looked dated, nothing moved, the emoji picker was generic, there was no way to edit a photo before sending it, and new messages didn't scroll into view on their own.

The verdict I wrote in my notes was 3 out of 10. The commit messages from that day say open testers gave it the same score, and either way nobody was arguing with the number. A presentation score like that is about how an app feels in the hand rather than whether it works, and that was exactly the problem, because underneath it everything did work.

## A file too big to think in

Before I could fix a single pixel, I had to deal with the code itself. Almost the whole messenger lived in one file called RoosterScreen.kt, which had grown to 12,700 lines, so changing the composer, the chat list or a settings row meant scrolling through thousands of lines of unrelated screens to find the right spot. Programmers call a file like that a god-file, since it knows about everything and nobody can hold it in their head.

So on 6 October the first commit split it into about twenty files, one per feature, covering the chat list, the chat view, the bubbles, voice notes, the composer, settings, profile and the rest, and it changed nothing about how the app behaved. That sounds like housekeeping, and it was, but every change that followed that day would have been miserable without it.

## What a tester saw change

Then came the part people could actually see. The message list used to be anchored to the top of the screen, which meant that when the keyboard rose, the newest messages slid off the bottom and stayed hidden. I flipped it so the list grows upwards from the bottom, the way every big messenger does, using a setting called reverseLayout that simply draws the list starting from the last item. Now the latest message stays where your eyes are, whether the keyboard opens, older history loads or a panel swaps in.

The typing area became one enclosed pill with proper 48dp touch targets, dp being Android's unit for size on screen that stays roughly the same physical size on any phone, and 48 of them being about the width of a fingertip. Attachments opened as a sheet of large tiles rather than a cramped dropdown, the send button morphed and gave a small buzz, and message text went up to 16sp, which is the same kind of unit for text. I also rebuilt the emoji panel around the full Unicode 16 set, the complete official list of emoji, generated into a file called emoji.tsv inside the app, with categories, recently used, skin tones on a long press and search. Alongside that I added a photo editor with crop, rotate, filters, drawing, text and stickers, and a viewer that moves one photo per swipe.

## The one-frame dip

One bug decided whether any of this felt right. When you switch between the keyboard and the emoji panel, the panel has to take exactly the keyboard's height, or the typing box jumps up or down as the two trade places. My first version worked out that height while the screen was being described, a stage Android calls composition, and the trouble is that composition runs a frame behind the keyboard's movement. So every time the keyboard opened, the composer dipped by one frame and then caught up.

A single frame is about a sixtieth of a second, and you'd think nobody would notice, but everyone does, because that flicker is precisely what separates an app that feels native from one that feels cheap. The fix was to measure the height later, in the layout pass, which is the stage where Android decides where everything sits on screen, using a small piece of code I called Modifier.keyboardSlot. It takes the keyboard's full height and subtracts whatever part of it is already showing, and I checked it frame by frame on the emulator until the composer stayed on the same row of pixels through the whole swap, in both directions.

To be fair, that bug wasn't finished with me. On 12 November it came back in a new shape, after I'd made the bottom tab bar float and the screen stopped making room for the keyboard on its own. Part of the cause was the same old mistake of reading the keyboard's height in composition. It took one more fix to make the slot hold the keyboard's whole space by itself.

Meanwhile, dark mode taught me a rule that I still follow. Every colour theme in the app has a primary colour, which is the one the system uses for buttons, links and the send button, and I'd been using the deep version of each accent as that primary because it looks rich on sent bubbles. On a dark background, though, a deep indigo text button nearly disappears. So the deep tone now lives only inside sent bubbles, through a wrapper called SentBubbleTheme, while the primary goes bright so that buttons and links stand out against the dark.

I also checked every pairing of text and background for contrast, which is how different the two colours are in brightness, measured as a ratio where 21:1 is black on white and 1:1 is invisible. The accessibility standard asks for at least 4.5:1 for normal text, and most of the pairs came out above 6:1. That same day I introduced quiet line patterns behind chats, with Grid as the default, and dropped them from 7 percent strength to 5.5 after looking at them on the phone, which is a decision that would come back to bite me in December.

## The cost of not shipping

All of it went out as version 1.86.0, build 111, on 6 October, submitted to open testing. What came after is the honest part. I'd set myself a blunt rule not to release another bundle while there was a ton more work to do, so finished polish piled up unreleased on my own machine, and the next release, 1.87.0, didn't go out until 23 October, seventeen days later. Testers were looking at an older app while better versions of it sat in my history.

Even so, 1.86.0 became the base that every later design round was built on, and the twenty files I split that day are still how the messenger is organised. The composer it introduced still sits on the same row of pixels when the keyboard comes and goes.
