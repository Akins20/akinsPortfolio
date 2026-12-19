Hook: By August my app was a dark theme mirrored into light, with filled icons and boxed rows on every screen. I rebuilt it in a single day so that each colour carried exactly one meaning, and the rules outlived the colours themselves.

By the middle of August the look of the app had drifted into something I didn't respect. It had been designed dark first, and the light theme was little more than the dark one flipped by rote, with filled, chunky icons and every list row wrapped in its own rounded card. I wanted something deliberate, a flat, editorial look where colour carried meaning instead of decoration, and where light mode was a first-class theme rather than an afterthought.

That last part was personal. Because I run my own phone and computer in dark mode, I'd basically never looked at the app in light mode, and it showed. Nobody else was going to check it for me, because on this project nobody else meant me.

## A job for every colour

I called the new direction Daybreak, and its central rule is that each colour has one job, so that if you can name the hue you can name what it's telling you. Indigo, #5546D6, was the brand, used for sent bubbles, the floating new-chat button, send and filled buttons. Coral, #FF6F5E at the time, meant here, unread or act, so it went on unread counts, missed calls, the accent on a quoted reply and the marker for the active tab. Mint, #17C6A0, meant alive and sent, for online dots and the read tick. Light mode sat on a faint indigo mist instead of flat white, and dark mode on a deep indigo ink instead of flat black.

The day I did it, 12 August, you could see the rule land screen by screen. The read tick, which had been a pale blue, turned mint, while sent and delivered stayed muted, so the three states still read apart by one tick or two. Missed calls stopped using the generic error red, the same red as a failed action, and turned coral, which says something needs you rather than something broke. A quoted reply inside a bubble picked up a coral bar and author name, so it read as "in reply to" rather than as part of the message. On the home screen the top bar was cut to exactly three actions, and the unread filter carried a coral count.

## One colour that couldn't be a word

One contrast finding forced a split in the palette. Contrast is how clearly text stands out from its background, measured as a ratio where 21:1 is black on white and 1:1 is invisible, and the accessibility standard asks for at least 4.5:1 for normal text. The signal coral, bright and warm, fails that as text on a light background. It works beautifully as a fill, like a dot or a badge, but not as ink you have to read.

So wherever coral has to be text, a darker coral called CoralInk, #BE3826, stands in for it, and by October it measured 5.0:1 on the light mist and 9.7:1 on the dark ink. A colour that works as a dot doesn't automatically work as a word, and pretending otherwise only ships labels nobody can read. The exact coral and mint shifted a little as I tuned them, too, so by October the light theme's mint was a deeper #0FA588 and the coral a deeper #E5503B, and my own notes from different weeks disagree on the precise values.

## Flat, everywhere, in one pass

Going flat meant real surgery. I converted every filled icon in the app to its outline version, 311 of them across 21 screen files, from the navigation and top bars to the composer, calls, settings and every mini-app. Because outline icons take their colour from the theme, they appear as dark strokes on light surfaces and light strokes on the dark ink, with no colour to set on any single icon, which is the whole point. The one exception was the little rooster comb that marks the active tab, which stayed a drawn shape.

The component that groups details together, used on your own profile, other people's profiles and Workspace, stopped wrapping its rows in a rounded card. Changing that one shared piece flattened all of those screens at once, so rows now sit straight on the background, grouped by a heading and the whitespace after them. Task rows, the group member list and the Apps launcher lost their cards the same day. Whitespace now does the separating that borders and boxes used to do.

The risk was the shape of the change, a single sweeping pass over every icon, every sheet and every row in one day. A change that broad can hide a hundred small regressions, so I went over it on the emulator in both light and dark before trusting it.

## When the colours changed and the rules didn't

Three months later the system got a proper home. On 12 November I pulled Daybreak out into its own design-system module, which is a separate library holding the shared colours, type, spacing, icons and components that every screen is built from. Its values live as design tokens, which are named settings like "brand colour" or "sheet corner radius". They sit in one file following the W3C Design Tokens format, a common standard that lets the same values be turned into Kotlin for the app and into CSS and JSON for the website. Every bottom sheet in the app, 53 places in all, now goes through one shared sheet component.

The colours themselves didn't stand still. Three days before that, on 9 November, I decided the app's own default should be maroon on plain black and white, with a bright red comb, and indigo became one of several accent families rather than the brand everyone saw first. The mist and the ink gave way to white and black grounds.

What survived was the rule. Each colour still has one job, every family is held to the same contrast checks in a test, and the light theme gets looked at as carefully as the dark one. Even the little comb that marked the active tab was retired on 17 December, replaced by one short stroke of the pen that writes the R in the logo, sitting quietly under the word for where you are.
