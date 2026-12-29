Title: Fixing dark text on coloured buttons in dark mode
Hook: Dark mode showed near-black text on bright buttons and badges. One new colour tone in the theme made every filled control carry white text.

On 30 November I went through Rooster in dark mode. Buttons, the Apps key in the bottom bar, the Rooster AI badge, unread counts and the lines people write in an AI session had nearly black text and icons on bright fills.

I did not want to change them one at a time, because the next new button would have had the same fault. I changed the theme, where all colours come from.

## Where it came from

I had caused it on 6 October. Each colour theme has a primary colour for buttons and links, and a matching `onPrimary` for the text on top. A deep indigo primary was hard to see on a dark background, so I kept it for sent bubbles and made the dark theme's primary much brighter.

A bright fill needs dark text to be readable, so the theme paired it with near-black. Coral and the red for Delete behaved the same way.

## A new tone, solidDark

Rooster's design system is called Daybreak. Each accent colour in it is a family of tones from deep to bright.

I added a tone called `solidDark` to every family. It is the brightest tone on which white text still has a contrast of 4.5:1, the accessibility minimum for normal text. It is now the primary colour in dark mode, and `onPrimary` is always white.

Coral fills, used for unread and missed calls, are now a lighter coral with white text. The error red is a mix of its light and dark versions, also with white. Mint stays bright as a small dot and gets a deeper tone when it is used as a fill.

Tests check that the text on primary, coral and error fills is white and has enough contrast in every family. People can also create their own accent, so the tests run eight very different colours through the same rules, from bright yellow to pure black and pure white.

The same tone is also used for small accent text on the dark background, such as links. Its contrast fell to between 4.1:1 and 4.6:1, with the main brand accent at 4.58, and the test for this case asks for 4.0. One tone could not serve both. Filled controls appear on every screen while small accent text is rare, so I prioritised the fills.

## Rules for new screens

New fills use `primary` and `onPrimary`, or the sent bubble's theme. I check dark mode for every change.

On 1 December I fixed a related fault. Every accent except the default had tinted the black and white background, and sheets and menus picked up purple from default values I had never set. An accent now changes only its own highlights.
