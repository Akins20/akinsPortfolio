Title: The two retired apps behind Rooster's sync and scheduler
Hook: I retired Scout and folded Cadence into Tasks on 20 October. Their sync layer, server scheduler and browser tools still power Rooster.

Scout duplicated the deep cited research that Rooster's main assistant could already run inside chat. Keeping "things I need to do" and "things that run for me" in two separate apps, Tasks and Cadence, also confused people. Neither standalone app exists now, yet most of the backend machinery the messenger depends on was built and tested inside them first.

## Scout and the sync layer

Both Scout and Cadence came before the messenger on Rooster's mini-app platform. You gave Scout a decision question, and it opened real web pages in the in-app WebView browser. It read them and saved a Brief with a recommendation, a comparison table, key findings, page citations and a task checklist you could add in one tap.

To make Briefs follow you to a new phone, I built account sync between the phone and the server. When the same Brief changed in two places, last-write-wins kept the newer update. Deletions used tombstones, small markers saying an item was deleted so it would not come back on the next sync.

I put that sync layer through an adversarial code review set up to hunt for state and security bugs. It found 11 real issues, including an account leak on logout. Fixing all 11 gave me a sync layer I could reuse for digests, settings and social data.

## Cadence and the 60-second scheduler

Cadence added scheduled work to the same AI loop. Digest routines produced cited summaries on a set schedule. Watch routines monitored a topic and raised an alert only when something material changed.

On the server, a scheduler woke up every 60 seconds, found any routines that were due and ran them. Each watch alert carried two short notes: what had changed and why it mattered. The results landed in an in-app inbox over the sync layer Scout had proven.

In the first full run, I created a daily-brief routine on a phone and let it sync to the server. Within about a minute the scheduler ran it automatically and delivered a digest with 7 citations to the phone's inbox.

## The 30 July logout leak

Proving sync in Scout did not automatically cover new tables added later. On 30 July, after the messenger had become the centre of the app, I found a similar leak. Signing out cleared the assistant's tables and left every conversation, message, channel, workspace and cached photo on the phone. The next person to sign in on that device could read the previous user's messages until the first sync overwrote them.

I changed sign-out to clear every table and cache that belongs to the account. When I checked on a phone, 6 conversations, 178 messages, 3 workspaces, 12 channels and the photo cache all went to zero. The theme colour stayed because it belongs to the phone.

## The missing Scout tile

On 24 August, during a mini-app audit, I found that Scout had no tile in the Apps grid. Its screens existed in the build and the assistant told people to "open it in the Scout app", yet nothing opened it. I added the tile and checked on a phone that it worked. Less than two months later, on 20 October, I retired Scout and folded Cadence into Tasks as the Routines tab.

The retirement kept old pieces working. The sign-in store and the Briefs table stayed so nobody was signed out and no data had to move. The assistant's tools kept their old names, and an old Cadence link still opens the Routines tab in Tasks.
