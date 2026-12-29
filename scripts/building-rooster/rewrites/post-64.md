Title: Daybreak, the design system behind Rooster
Hook: In August I gave each colour in Rooster one meaning and replaced filled icons and cards with outlines and space. The rules are still in use.

By mid-August, Rooster had been designed for dark mode and the light theme was derived from it. Icons were filled, and every list row was in a rounded card. I use dark mode on all my devices, so I had hardly looked at the light theme.

On 12 August I rebuilt the look in one day and named it Daybreak.

## One meaning per colour

Indigo, `#5546D6`, was the brand colour: sent bubbles, the new chat button, filled buttons. Coral, `#FF6F5E` at the time, marked things that need you: unread counts, missed calls, the bar on a quoted reply, the active tab. Mint, `#17C6A0`, marked online and read. Light mode had a pale indigo background and dark mode a deep indigo one.

The read tick changed from pale blue to mint, while sent and delivered stayed grey. Missed calls changed from the red of failed actions to coral. A quoted reply got a coral bar and name, and the home screen's top bar was reduced to three actions.

## Coral as text

Text needs a contrast of at least 4.5:1 with its background. The bright coral does not reach that on a light background, so it works for dots and badges only. Text uses a darker coral, CoralInk, `#BE3826`. In October it measured 5.0:1 on the light background and 9.7:1 on the dark one.

The colours moved a little over time. By October, mint in light mode was `#0FA588` and coral `#E5503B`. My notes from different weeks do not fully agree on the values.

## Outlines and no cards

I replaced 311 filled icons in 21 screen files with their outline versions. They take their colour from the theme, so no icon needs its own. The small rooster comb that marks the active tab stayed a drawn shape.

The component that groups details on profiles and in Workspace lost its rounded card, which changed all of those screens at once. Task rows, the member list and the Apps screen followed, and groups are now separated by a heading and space.

A change this wide can break many small things, so I checked it on the emulator in light and dark.

## Later changes

On 12 November Daybreak became a module of its own with the colours, type, spacing, icons and components. The values are design tokens in one file in the W3C Design Tokens format. Kotlin for the app and CSS and JSON for the website are generated from it. All 53 bottom sheets use one shared component.

On 9 November the default colours changed to maroon on plain black and white, with a bright red comb. Indigo is now one of several accents. On 17 December the comb was replaced by a short pen stroke from the R in the logo.

Each colour still has one meaning, a test checks the contrast of every accent, and I check both themes for each change.
