Hook: When an upload failed, I put a dark Retry pill on top of it, and on a tiny voice note it looked ridiculous. The pill didn't survive the day, and getting rid of it was how I learned to stop laying things over small controls and start changing the controls themselves.

Until 4 December, a stopped upload in a chat didn't tell you very much. If your connection dropped while a photo, a voice note or a file was going up, the bubble just sat there with a small clock or a thin red line under it, and nothing on it said you could try again. So the first change that day was to put a retry button and the word Retry right where the progress ring had been.

On a photo that looked good. On a voice note or a file, I put the icon and the word together on one solid dark pill, so the bubble kept its height and the file name stayed readable. I also removed the red line, since it was offering the same action twice. It seemed tidy, and I moved on.

## A heavy pill on a small bubble

Then I looked at it properly. The pill was 44dp tall, dp being Android's unit for size on screen that stays about the same physical size on any phone, with a shadow underneath, an icon and a word. Over a photo that fills half the screen, that's a sensible mark. On a voice note, though, the whole bubble is barely more than a play button and a waveform, so the pill was a heavy dark lozenge crushing a small control, and a file bubble looked just as clumsy.

The pushback I wrote down was precise. A big retry label and a big shadow don't belong on small UI, and the small control should simply swap in a small retry icon. It was right, and the fix went in the same day.

The idea underneath it is what I've come to call working with scale. Every mark you put on screen, whether it's a label, a ring or a warning, should be sized to the thing it describes, because a mark that's bigger than its subject stops describing it and starts hiding it. A retry pill as large as a voice note isn't telling you the voice note failed so much as covering the voice note up.

## The control becomes its own retry button

So I made the mark match the thing it sits on. On a picture, a photo or a video, a 44dp circle on a darkened scrim, which is a see-through dark layer that makes white readable over any image, plus a short word still works, because there's room for it. On a small control, like the voice note's play button, the file's type tile or an icon in a list row, I swap the glyph inside that control instead. The glyph is just the symbol drawn in it, so a play triangle becomes a retry arrow, at the same size and in the same ink colour, with no word and no dark scrim.

In code, the voice-note bubble and the file bubble each gained a "stopped" flag, and the retry or resume symbol comes from one shared place. The retry button stops being something laid on top and becomes the control's own icon, briefly changed, so the bubble looks the same as always except that the thing you'd normally press now means try again.

## Progress follows the same rule

The same idea fixed progress next. The big progress ring with a percentage in the middle had the same problem as the pill, and what I wanted on small bubbles was a small ring with no number. So voice notes and files now draw a thin ring inside the play button or the type tile, a 2dp line in the bubble's own ink colour, with an X in the middle that pauses the upload and no percentage text. A file coming down to your phone takes the same small ring. Only photos and videos keep the large ring laid over them, number and all, because the surface is big enough to carry it.

Building that turned up a real bug along the way. If you paused an upload on a slow connection and pressed resume before the old attempt had fully wound down, the new upload went up with no ring at all and no way to pause it. The old attempt still had the message marked as stopping until its last chunk landed, and when it finally finished it cleared the ring that belonged to the new one. Now a fresh attempt clears that stopping mark, late reports from a stopped run are ignored, and its ending leaves a newer upload's ring alone.

All of it went out the same day in version 1.97.0, alongside a related fix so that the X on a sending photo or video pauses it rather than deleting it.

## More branches, fewer surprises

The cost is more branching in the code. Each bubble type now handles its own stopped and progress states, instead of one shared overlay painting the same mark on everything. I usually resist that kind of duplication, because it means changing several places when one would do. Here, though, a generic overlay is exactly what produced the clumsy result in the first place. One component sitting on top can't know whether it's covering a large photo or a tiny play button, so it was bound to get one of them wrong.

What stuck with me is a checking habit as much as a design rule. Before I call a UI change done, I look at every bubble type on screen together, photo, video, voice note and file, because a fix that looks right on a photo can look absurd on a voice note. Big surfaces get big feedback, and small ones get small feedback, and the voice note's play button now just turns into a retry arrow when its upload stops.
