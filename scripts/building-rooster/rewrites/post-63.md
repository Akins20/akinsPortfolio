Title: Fewer and smaller buttons in Rooster
Hook: A screen in Rooster now has at most one primary button. Other actions moved to icons in the top corner or a More sheet.

By late November several Rooster screens had too many buttons. The profile page had a large centred photo, a switch, big tiles and a tall button. A Workspace team page showed action chips, tabs, pills, a link to another section, a floating New button and several cards before the first channel. Bottom sheets had large full-width buttons on top of each other.

## The rule

I worked through the screens between 20 November and 1 December with one rule: a screen's body has at most one primary button. Other actions are small icons in the top right corner, two at most, and the rest go into a More sheet. Some actions now need an extra tap and take a little longer to find, which I accepted for cleaner screens.

Posts, Drafts and Saved had looked like buttons, but they switch between lists. They are now a centred row of tabs with a line under the current one.

On the profile page, changed on 23 November, the photo is on the left with the name beside it. Profile and Posts are tabs, the actions share one row, and the numbers and the Follow button are smaller.

The team page followed on 1 December. It shows the team's name, who leads it, four tabs, and two buttons: New and More. More contains invite, how the team is doing, permissions, edit and leave. Pinned links are one line in the Channels tab, and filters appear only when there is something to filter.

## Smaller buttons

The buttons that were left were too big and gave no feedback when touched. I changed them on 4 December.

A sheet with a short question had two 52dp buttons, one above the other, and took up half the screen. A week earlier, testers had reported sheets whose last button was pushed off the screen by large text. I had fixed that by keeping the actions at the bottom of the sheet.

Two shared components in the design system handle this: `SheetActions` and `DaybreakButton`. Two actions now sit side by side in a row 44dp high, with the primary one on the right. They stack only if a label does not fit.

Text buttons have a pale background, so people can see that they are buttons. A pressed button shrinks to 96 percent and springs back alongside Android's ripple. With reduced motion switched on, only the ripple remains.

No screen offers the same action twice any more. That rule and the button limit now apply to every screen, sheet and dialog in the app.
