Hook: A profile page full of buttons, and a team page with chips, tabs, pills, links, a floating New and cards all at once. The note was simple, saying there were too many buttons, so I made the number of buttons a hard limit, and then found the ones left over were too big.

By late November I kept running into the same thing on screen after screen, and it was button clutter. The profile page had a body full of buttons, with a large centred photo, a pill switch, big tiles and a tall button stacked one under another. A Workspace team page was worse. Before you reached the first channel, it showed a row of action chips, a strip of tabs, a row of pills, a link to another section, a floating New button and a set of carded panels, all competing at once. Meanwhile the sheets that slide up from the bottom of the screen stacked large full-width buttons on top of each other, so everything was shouting and nothing was being chosen.

The notes I wrote about it were short. The team page was too cluttered, too many buttons and CTA, a CTA being a call to action, the button a screen most wants you to press. When every element is styled as something to press, the one that matters looks no more important than the rest.

## One primary button, and the rest move up

So between 20 November and 1 December I settled on a layout rule and applied it screen by screen. The body of a screen keeps at most one primary button, meaning the single filled, coloured button for the main thing you came to do. Secondary actions become small icon buttons in the top-right corner, with at most two there before the rest collapse into a More sheet.

View switchers were the subtle part. Things like Posts, Drafts and Saved are not actions at all, since they change which list you're looking at, yet I'd drawn them as buttons, and as buttons they competed with the real action on the page. So they became a centred tab header with an underline under the current one, which your eye reads as navigation rather than as three more things to press. Alignment matters more than you'd think here, because a centred row of words with one underlined looks like places you can be, while a row of pills looks like a row of choices.

On 23 November the profile page was the first to change. The photo moved to the left with the name beside it, Profile and Posts became the underlined tab row, the actions turned into low blocks sharing the width, and the stats and Follow button got smaller. On 1 December the Workspace team page followed, with the most dramatic difference of all. A team became its name, who leads it and four centred tabs, and the only two things to press were New and More, with More holding invite, how the team is going, who can do what, edit and leave. Pinned items moved onto the Channels tab as one line of links, and a row of filter pills now appears only when it genuinely filters something.

## Then the buttons that were left were too big

On 4 December, a few days after the clutter work, a second note arrived. The buttons that remained were too big, they needed to give feedback when touched, and there should be at most two per row.

Sheets were the clearest case. A sheet asking a short question had two 52dp buttons stacked one above the other, which made a one-line question take up half the screen. A dp is Android's unit of on-screen size that stays roughly the same physical size on any phone, and 48 of them is about a fingertip, so 52dp stacked twice is a lot of screen for two words. A week earlier testers had also reported sheets on some phones where the button to finish had been pushed off the bottom entirely by larger text, which I'd fixed by pinning the action to the sheet's foot so it always stays in view.

So I rebuilt the two shared pieces every sheet and button go through, SheetActions and DaybreakButton, inside Daybreak, my design system, which is the shared set of colours, text styles and components that every screen is built from. Now at most two actions sit side by side in a single 44dp row, with the primary on the right, and they only stack when a label genuinely can't fit in half the row.

Every action also sits on a soft neutral pill, a pale rounded shape behind it, so even a bare text button still reads as a button and nobody has to guess what's tappable. Pressing one makes it sink slightly, shrinking to 96 percent of its size, and then spring back while the ripple, Android's spreading circle of touch feedback, plays over it. For anyone who has turned on reduce motion in their phone's settings, the sink is switched off and only the ripple remains, because that setting is a request I want to honour everywhere.

## Less on screen, a little more to find

There's a real cost to this. Some actions are now one step further away, tucked into a More sheet or a top-right icon instead of sitting visibly on the screen, and some people may take a moment longer to find them. I decided that a calm screen with one obvious action beats a loud one where every element is equally shoutable and nothing has been chosen.

These became standing rules across the profile, Workspace and every sheet and dialog in the app, and I folded in one more while I was there, which is that the same action is never offered twice on one screen. The team page that once carried six kinds of control now shows its name, four tabs and two buttons.
