Hook: The note was one line long and the scope was total. In dark mode, dark text on coloured buttons looked like black blots, and the fix had to cover every one of them at once.

On 30 November I was going through the app in dark mode and kept seeing the same ugly thing. Buttons, the Apps key on the bottom bar, the little Rooster AI badge, unread counts and the lines a person writes in an AI session all showed dark, nearly black text and icons sitting on bright coloured fills. Each one looked like a black blot punched into a glowing pill. The note I wrote myself was blunt, asking why there was black text in dark mode at all and saying to fix it everywhere.

That second half mattered more than the first. I could have hunted down each button and badge and patched them one at a time, and I'd have missed some, and the next new button would have brought the problem straight back. So I made the call to fix the whole class of mistake at once, in the one place every colour comes from.

## How October set this up

The odd part is that I'd caused this myself, two months earlier, while fixing a different dark-mode problem. Every colour theme in the app has a primary colour, the one the system paints buttons, links and the send button with, and each primary comes with an "on" colour, called onPrimary, for any text or icon drawn on top of it. On 6 October I'd noticed that a deep indigo primary vanished against a dark background, so I kept the deep tone for sent bubbles only and made the dark primary much brighter.

That solved one problem and quietly created the next. A bright, light fill needs dark ink to stay readable, so the system had paired those bright primaries with near-black text, and the same thing happened with coral and with the red used for destructive actions like Delete. Light-coloured pills with black words on them look fine in a light theme, but in a dark one they jump out like holes in the screen.

## Fixing it in the theme

The only sane place to fix a whole class of colour problem is the theme layer, which is the single set of rules that hands every screen its colours, so that's where the change went. My design system is called Daybreak, and a design system is simply the shared set of colours, text styles and components that every screen is built from, so that a change in one place reaches everywhere. Each accent colour in it is a family of related tones, from deep to bright.

I gave every family a new tone called solidDark. It's the brightest tone between the family's deep and bright ends that white text still reads on at 4.5:1. That ratio is a contrast measure, comparing how bright the text is with how bright its background is, where 21:1 is black on white, 1:1 is invisible, and 4.5:1 is the accessibility standard's minimum for normal text. That solidDark tone became the dark theme's primary, and onPrimary was pinned to white, so every filled button in dark mode now carries white words, the same way the sent bubble always had.

The other signal colours got parallel rules. The coral used for unread and missed calls fills with a lighter coral and carries white, and the error red uses a blend between its light and dark versions that white reads on, so a Delete button in the dark finally says Delete in white. Mint, the colour for online and read, stays bright as a small dot on the ground, and on the rare occasions it's used as a fill it gets its own deeper solid with white on top.

I also wrote tests that check every family in dark mode, confirming that the ink on primary, coral and error fills is white and that it clears the contrast bar. There's a version for custom accents too, since people can grow a colour family from any colour they like. It runs eight very different seed colours through the same rules, from a bright yellow to pure black and pure white, and each must come out with a fill white can sit on.

## The number I didn't round up

That guarantee had a price, and I wrote it down plainly rather than pretending the numbers were cleaner than they were. Making every fill dark enough for white text also changed how the accent colour looks when it's used as small text directly on the dark background, like a link. Those pairs dropped to between 4.1:1 and 4.6:1, with the main brand accent as small text sitting at 4.58, which is right on the line and in places just under it. The test I wrote for that case asks for 4.0, not 4.5, and that difference is the compromise in writing.

I accepted it on purpose. The choice was between filled controls that always carry white and never show a black blot, and accent-coloured small text that clears the standard comfortably, and I couldn't have both with one tone. Filled controls are everywhere and loud, while accent small text is rare and quiet, so I took the first.

## What I check now

A rule came out of it that I apply before I call any UI work finished. New fills use the theme's primary and onPrimary, or the sent bubble's theme, and never a bright accent tone as a fill or a dark tone as ink. Dark mode gets checked every single time, rather than once light mode looks right.

The next day I found the same family of mistake one layer down, because every accent except the default had been tinting the black and white ground, and raised sheets and menus were picking up stray purple from defaults I'd never overridden. That went on 1 December, so each accent now keeps only its own highlights. Looking back, the note that said fix it everywhere was really describing my theme rather than any single button, and the Delete button in dark mode now reads in white.
