Title: Building and testing the backend before any UI
Hook: After an earlier project broke on half-built server code, I built and tested Rooster's social and organisation backends end to end before any UI.

On an earlier web portal project, I built screens over a half-finished backend. The interfaces looked done while data-model, transaction, realtime and background-job bugs stayed hidden. Fixing them later cost far more. Since then I finish and prove the full backend before building any screen on top of it.

Proving a backend means four things. Every test suite passes. The real seed data loads through the real services instead of straight database inserts. Data flows end to end through the running server and its background worker, which handles slow jobs like video processing. Finally, I watch the results arrive over the real web addresses and live connections the app will call.

## Why screens hide backend bugs

Screens built on an unfinished backend give false confidence. Clicking through a flow proves that one happy path draws on screen. Transactions, caches, realtime updates and background jobs stay untested.

## Nine phases for the social backend

I built the public social side in nine phases before touching any UI. It covers profiles, posts, feeds and likes. Phase 0 started on 13 August with a separate service, its own database and a health check covering both data stores. I added one protected test route and checked it over HTTPS from outside. Unauthenticated calls were refused, and a real account got through.

Eight more phases followed: identity and following, media, posts, engagement, feeds, search, activity and notifications, and safety and admin tools. Each phase ended with multi-angle AI adversarial reviews. I checked every finding against the code before fixing it.

Those reviews caught bugs in code whose tests had already passed. In the identity phase, a 60-second cache window let a blocked person follow the user who had just blocked them. Display names also accepted invisible characters that allowed impersonation. In the media phase, abandoned video uploads never reserved quota and could fill shared disk past the 2 GB per-user limit. A video lying about its length could also tie up the server's single CPU for 15 minutes. In the engagement phase, one user could push the public share count on their own post to about 2,880 shares a day, which would skew feed ranking.

On the morning of 14 August I ran one final review across the whole social backend. The first screen, the home feed, went in about 30 minutes later.

## What the screens still broke

Building the backend first did not make the screens bug-free, though server validation made client errors easy to trace. On 18 August I found that no video clip had ever posted. A reused name in the Android code sent a post status of "ready" after upload and processing finished. That is not a valid server status, so the server refused it and the app threw away the uploaded clip.

On 19 August I fixed eight more tap-handling bugs on the screens. On video clips, like buttons never updated their state. Unliking was impossible, and each tap bumped the main feed's count higher.

## The same rule for organisations

When workspaces grew into an organisation layer with teams, managers, announcements and an audit log, the 26 October plan kept the same order. On 27 October I added a test that starts the real server on seeded accounts and a fresh database. It drives HTTP and WebSocket calls like the app will. It creates teams and channels, sends announcements and collects confirmations, admits a guest to one channel, runs a background export job and removes a member.

Before the organisation server went live, the dry run on a copy of the real data counted seven workspaces with no owner and nobody left in them.
