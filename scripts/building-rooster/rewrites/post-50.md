Hook: You tap the notice that says there are new posts, and the Feed opens on an old post from a contact while the newest one sits at the very bottom. That's exactly backwards, and it took two separate bugs, one on the phone and one on the server, to produce it.

By early December the Feed had a small dot that lit up when there were new posts. The dot was doing its job. The trouble was what happened next. Instead of the newest post, you'd land on whatever you'd been looking at last time, and if you kept scrolling to the end you'd find the post that had lit the dot in the first place. I fixed both halves in one change on 8 December, but they were really two different bugs that happened to line up, and the second one was hiding behind the first.

## The phone that remembered too well

The phone's half came from something that's usually a good thing. On Android, the code that holds a screen's data, known as a view model, can outlive the screen itself, so when you hop away to look at someone's profile and come back, your place is still there and nothing has to load again. In this case the view model that held the Feed outlived the Feed tab, and when you came back to it, the code that loads the Feed saw that it already had a list ready and did nothing. The pager, the part that lets you swipe from post to post, simply carried on from the page you'd left.

New posts weren't being ignored completely, but they only arrived at the end, when an old session was eventually restarted, which is why the newest post ended up last. So I gave the Feed tab a proper decision to make each time it opens. It now fetches afresh from the top if the new-posts dot was lit, if the list it's holding is more than five minutes old, or if nothing has loaded yet. It only resumes where you were on a quick return, such as a hop out to a profile and back.

I pulled that decision out into a small function of its own, which does nothing except take those few facts and give back an answer, and I wrote tests for it. That might sound like a lot of ceremony for one condition, but conditions like this one tend to rot quietly as other code grows around them, and a tested function can't drift without a test noticing.

## One like against all of freshness

Even with the phone fixed, though, the server was the one actually burying the newest post, and that part took more thought.

The Feed draws first on people you have some tie to, whether that's a saved contact, someone you follow, someone you've chatted with or someone in a group with you, and closer ties count for more. Posts from those people were ordered by a score made of three things multiplied together. The first was how close the author is to you, the second was how fresh the post is plus how people have responded to it, and the third was your own history with that author. Inside the middle part, freshness was worth at most 2, for a post that had only just gone up, and it faded quickly as the post aged. A single like, meanwhile, carried a weight of 3 before being squashed down, and even squashed it was worth almost as much as freshness at its very best.

In other words, a post only a day old with one like already outscored a brand new post that nobody had reacted to yet, simply because the new one hadn't had time to collect anything. So when a contact posted something new, an older post of theirs that happened to have a like would sit above it, and the post you'd come to see slid down the list.

## Why I didn't just sort by newest

The tempting fix was pure recency, where you show the newest posts first and stop there. I turned it down on purpose, because the Feed is built around a rule I'd set when I rebuilt it in November, which is that closeness leads. A day-old post from a saved contact should come before a brand new one from someone you merely share a group with. Pure recency would have quietly thrown that away, along with the reason the Feed exists at all instead of being a plain timeline.

So the fix split the Feed into two tiers. Posts you haven't seen yet are now ordered by how close their author is, and within the same circle, newest first, which means likes don't come into it at all until you've actually seen a post. Posts you've already seen keep the full score, with closeness, freshness and response all together, so the things you've scrolled past still settle into a sensible order behind the new ones.

That's less obvious than one sort, and I'll admit that a second reader of the code has to stop and work out why unseen and seen posts are treated differently. To keep it honest, there's a test that guards the older promise that closeness leads, which still passes, and a new test that checks the Feed opens on the newest post you haven't seen. I took the cost of that extra complexity because the simpler path would have undone what the Feed was meant to be.

## Two halves, two release days

The phone's half went out the same afternoon, in version 1.98.0. That evening I moved the code behind the posts screens into shared code, so the iPhone version of the app could use the same logic, which meant the new opening rule came along with it.

The server's half went live on 14 December, and a short public post on the site's blog explained the change under the title "The Feed now opens on what's new". So from the 14th, when the dot lights up and you tap it, the post that lit it is the first thing you see.
