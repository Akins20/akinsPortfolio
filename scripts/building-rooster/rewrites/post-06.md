Hook: I once built the screens before the backend was finished, and it went wrong in a way I never forgot. Since then I have kept one rule, which is that nobody gets a screen until the data flows end to end.

This rule came from a mistake. On an earlier project I built the screens of a web portal while the backend, the part that runs on the server and actually stores and moves the data, was still half-built. It went badly enough that I've treated the lesson as law ever since. The rule is simple to say. The full backend comes first, and it has to be proven before any web or phone screen gets built on top of it.

Proven, for me, means four things. Every test suite has to pass, and then the real seed, which is the starting set of sample data, has to be loaded through the real services rather than pasted straight into the database. After that the data has to flow end to end through the running server and its background worker, the separate process that handles slower jobs such as processing a video, and I have to watch it arrive. Only then do I build the screen that sits on top.

## Why a screen can lie to you

The reasoning is easy to see once you've been burned by it. A screen built over an unfinished backend gives you false confidence, because it looks like progress and it demos well, while it quietly hides every hard problem until much later, when each one costs far more to fix. Those hard problems live in the data model, in the transactions that have to succeed or fail as one, in the realtime path that pushes updates to people as they happen, and in the background jobs. Worse, clicking through the screen in a browser starts to feel like proof that the backend works, when all it really proves is that one happy path draws correctly.

So the discipline is to finish every slice of the backend and check it on its own terms. That means running the tests, loading the real seed through the real services and pushing data through the actual web addresses the app will call, the background jobs and the live connections, and watching it land.

## Nine phases before the first screen

The public social side, with its profiles, posts, feeds and likes, was built exactly this way. It started on 13 August with what I called Phase 0, the foundations. That was a separate service with its own database, a health check that confirmed both of its data stores were answering, and a single protected test address whose only job was to prove the whole chain worked. I checked it over a secure connection from outside, and a request without an account was refused while a request from a real account got through.

After that came eight more phases, covering identity and following, media, posts, engagement, feeds, search, activity and notifications, and finally safety and admin tools. Each of those ended with an adversarial review before I moved on, which is a review set up to attack the code rather than admire it. Several AI reviewers each came at it from a different angle, and every finding had to be checked again before I accepted it as real.

Those reviews repeatedly caught real defects in code that had already passed its tests. In the identity phase, someone could follow a person who had just blocked them, by slipping through a sixty-second window in which the block hadn't yet reached a cache, and display names accepted invisible characters that could be used to impersonate someone. The media phase had two serious holes that would have let one person take the service down. An abandoned video upload never reserved its space, so it could fill the shared disk far beyond the 2 GB each person was allowed. A video that lied about its own length could tie up the server's only processor for fifteen minutes. In the engagement phase, the share counter could be pumped by one person to around 2,880 shares a day on their own post, on a public number the feed would later use for ranking.

Each of those phases was finished, reviewed, fixed and checked live before the next one began. On the morning of 14 August I ran one last review across the whole backend, and the first screen, the home feed, appeared about half an hour after that.

## What the screens still found

To be fair, building the backend first doesn't make the screens bug-free, and the next few days proved it. On 18 August I found that no video clip had ever been posted successfully. A name inside the app's own code had been reused by mistake, so after a clip had finished uploading and processing, the app asked the server to publish a post with a status of "ready", which isn't a real status. The server refused it, exactly as it was built to, and the app threw away the clip it had just uploaded. The next day I fixed eight more problems with how the screens handled taps, such as like buttons on video clips that never updated, so unliking was impossible and each tap nudged the main feed's count a little higher.

Even so, most of those were in the screens rather than in the data beneath them. When the screen asked for something wrong, the backend said no, which is a lot easier to trace than a backend that quietly says yes to everything.

## The same rule in October

That's why I reached for the same rule when the workspace grew into a full organisation layer, with teams, managers, announcements and an audit log. The plan I wrote on 26 October said it plainly, backend first. The next day I added a test that starts the real server on a seeded set of accounts and a fresh database, then drives it over the web and the live connection the way the app eventually would. It creates teams and channels, sends announcements and collects confirmations, lets a guest into one channel, makes an export through a background job and removes someone at the end.

It's slower at the start, and it feels less satisfying, because for a while there's nothing to look at. But the screen you eventually build sits on something you've already proven, so the demo is telling the truth. Before the organisation server went live, I ran a dry run on a copy of the real data, and it counted seven workspaces with no owner and nobody left in them.
