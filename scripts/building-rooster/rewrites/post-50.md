Title: Opening the Feed on the newest unseen post
Hook: The Feed opened on an old post because the app kept its last list and the server ranked one like above freshness. Both were fixed in December.

Rooster's Feed has a dot that lights up when there are new posts. In early December, tapping it opened the post you had looked at last. The new post was at the end of the list. There was one fault in the app and one on the server.

## In the app

On Android, a screen's data is held in a view model, which can stay in memory after the screen closes. That is useful when you open a profile and come back. The Feed's view model also stayed when you left the Feed tab. On your return it already had a list, so it loaded nothing, and the pager continued on the same page. New posts were added at the end.

Now the Feed loads from the top in three cases: the dot is lit, the list is more than five minutes old, or nothing has loaded yet. After a short visit to a profile it stays where you were. This decision is a small function with its own tests.

## On the server

The Feed starts with people you have a tie to: saved contacts, people you follow, people you have chatted with, and members of your groups. Each post got a score from three parts multiplied together: how close the author is to you, freshness plus reactions, and your history with that author.

Freshness was worth at most 2, for a brand new post, and fell quickly. One like had a weight of 3. A logarithm reduced it, but it was still worth almost as much as the highest freshness. A day-old post with one like therefore ranked above a new post with none.

## Why I did not sort by date

Sorting by newest would have been the simplest fix. The Feed has a rule from November that close people come first: a day-old post from a saved contact ranks above a new one from someone who only shares a group with you. Sorting by date would remove that.

I split the posts into two groups instead. Unseen posts are ordered by closeness and then by date, and reactions do not count. Seen posts come after them and keep the full score.

This is harder to read in the code than one sort. Two tests cover it: one checks that close people still come first, the other that the Feed opens on the newest unseen post.

## Release

The app's part shipped on 8 December in version 1.98.0. That evening I moved the code of the post screens into shared code, so the iPhone version uses the same rule. The server's part went live on 14 December, with a short note on Rooster's blog called "The Feed now opens on what's new".
