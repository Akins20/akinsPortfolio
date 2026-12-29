Title: Sizing retry and progress icons to the control
Hook: A 44dp Retry button covered small voice notes in Rooster. Small bubbles now change the icon inside their own button.

Until 4 December, a failed upload in a Rooster chat showed a small clock or a thin red line and no way to try again. That day I added a retry button with the word Retry in place of the progress ring.

It worked on photos. On voice notes and files I put the icon and the word on a dark rounded button, 44dp high with a shadow. A voice note is only a little larger than its play button and waveform, so the new button covered most of it. I changed it the same day.

## Large and small bubbles

Photos and videos have enough room for a 44dp circle with a short label on a dark layer.

In a voice note, a file or an icon in a list row, the symbol inside the existing control changes. The play triangle or the file icon becomes a retry arrow in the same size and colour, with no label and no dark layer.

In the code, each bubble type now handles its own stopped and progress states. Voice note and file bubbles take the symbol from one shared place. That is more code than one shared layer, which could not tell whether it covered a large photo or a small button.

## Progress

The progress ring had the same problem. Voice notes and files now show a 2dp ring inside their button, with an X that pauses the upload and no percentage, and downloads look the same. Photos and videos keep the large ring with the number.

## A bug with pause and resume

If you paused on a slow connection and resumed before the old upload had stopped, the new upload had no ring and could not be paused. The message was still marked as stopping until the old upload sent its last chunk. When that finished, it removed the new upload's ring.

A new upload now clears the mark, reports from the old one are ignored, and the end of the old one no longer changes the ring.

This went out the same day in version 1.97.0. In that version, tapping the X on a photo or video being sent pauses the upload, where previously it deleted it.
