Title: Building and testing the backend before any UI
Hook: After an earlier project broke on half-built server code, I built and tested Rooster's social and organisation backends end to end before any UI.

In an earlier project, a web portal, I built the screens while the backend was half finished. The portal looked done, but there were faults in the data model, the transactions and the background jobs that nobody could see on the screens. Fixing them later cost far more. Since then I finish and test the backend before I start on a screen.

I call a backend finished when its test suites pass and the seed data can be loaded through the real services, without direct database inserts. I also run data through the live server and its background worker, which handles slow jobs like video processing. Then I check the results on the same web addresses and live connections the app will use.

## Why screens hide backend bugs

Clicking through a screen tests one path with one user. I don't see what happens when two people change the same thing, when a cache is out of date or when a background job stops halfway.

## Nine phases for the social backend

I built the public social side in nine phases before touching any UI. It covers profiles, posts, feeds and likes. Phase 0 started on 13 August with a separate service, its own database and a health check covering both data stores. I added one protected test route and checked it over HTTPS from outside. Unauthenticated calls were refused, and a real account got through.

The other eight phases covered identity and following, media, posts, engagement, feeds, search, notifications, and safety with the admin tools. At the end of each one I had AI reviewers try to break the code from several angles. I checked every finding against the code before fixing it.

Those reviews caught bugs in code whose tests had already passed. In the identity phase, a 60-second cache window let a blocked person follow the user who had just blocked them. Display names also accepted invisible characters that allowed impersonation. In the media phase, abandoned video uploads never reserved quota and could fill shared disk past the 2 GB per-user limit. A video lying about its length could also tie up the server's single CPU for 15 minutes. In the engagement phase, one user could push the public share count on their own post to about 2,880 shares a day, which would skew feed ranking.

On the morning of 14 August I ran one final review across the whole social backend. The first screen, the home feed, went in about 30 minutes later.

## What the screens still broke

The screens still had bugs, but the server checks its input, so they were easy to trace. On 18 August I found that no video clip had ever posted. A reused name in the Android code sent a post status of "ready" after upload and processing finished. That is not a valid server status, so the server refused it and the app threw away the uploaded clip.

On 19 August I fixed eight more tap-handling bugs on the screens. On video clips, like buttons never updated their state. Unliking was impossible, and each tap bumped the main feed's count higher.

## The same rule for organisations

When workspaces grew into an organisation layer with teams, managers, announcements and an audit log, the 26 October plan kept the same order. On 27 October I added a test that starts the real server on seeded accounts and a fresh database. It drives HTTP and WebSocket calls like the app will. It creates teams and channels, sends announcements and collects confirmations, admits a guest to one channel, runs a background export job and removes a member.

Before the organisation server went live, the dry run on a copy of the real data counted seven workspaces with no owner and nobody left in them.
