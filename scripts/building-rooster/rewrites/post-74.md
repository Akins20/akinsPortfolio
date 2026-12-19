Hook: I wanted an official account that every user sees and nobody can reply to or remove, plus a public blog that mirrors each announcement. I also wanted all of it to go out on time without me standing over every release.

The idea was a familiar one, since WhatsApp and Telegram both have an official account that sits in your chat list, tells you what's changed and can't be answered. I shipped the server side of mine on 4 November, and it was built around one slightly odd conversation. Its only member is the sender, the official account itself, and everyone else can read its history without ever joining it.

## A chat with one member and every reader

That design does a lot of quiet work. Every part of the server that writes into a chat already checks whether you're a member first, so a reader who isn't a member gets refused everywhere without any new code, and I added two extra checks behind that in case one path ever slipped. Your own view of it, such as where you've read up to, whether you've muted or pinned it, is only written when you actually do something. So a brand-new account sees the official chat without the server writing a single row, and five thousand readers cost nothing to store. The whole feature sat behind a feature flag, a switch on the server that can turn it on or off without a new app release, and it started off.

Posts don't come from the app at all. I write them from a separate admin tool on the server, which demands a reason and the name of who's posting, caps how many posts can go out in a day, and always shows a dry run first. A dry run is a rehearsal, where the tool shows exactly what would happen without actually doing it. The end-to-end test of the real tool caught a deadlock before it shipped, a situation where two parts of the code each wait for the other forever, which the official chat's pin count had introduced.

That dry-run habit earned its keep almost at once. It showed me that the app puts a post's raw text straight into the phone's notification. Formatting written in Markdown, the simple system where you type `*bold*` to get bold text, would have appeared on every lock screen as literal asterisks, even though the chat itself drew it in bold. So I write titles as plain lines now.

## Scheduling, and a bug hiding in backups

On 17 November I wanted announcements scheduled ahead of time, because until then a post went out only at the moment I ran the tool. The answer was a scheduled-post table on the server, checked on the same 15-second tick that already handles messages people schedule to send later. Every scheduled post carries an operation id, a unique label for that one job, and the id doubles as the post's own id. That makes the job idempotent, a word that means doing it twice has the same effect as doing it once, so if the server crashes halfway and tries again, it finds the post already made rather than posting it twice. Anything more than 3 hours late, say because the server was down at the time, is marked as missed rather than posted late, so nobody gets yesterday's news at the wrong hour.

The dry run for a scheduled post also shows the moment in London, Lagos and UTC side by side, so a slip of the time zone shows up before anything is queued. The same day I added one photo or one video per post, shown in the notification as well.

Along the way I found a bug that had nothing to do with scheduling. The app remembers whether it has joined the push topic for official posts, a kind of mailing list that every phone subscribes to, and that record was included in Android's automatic backup. So when someone reinstalled the app, the backup restored "already joined" onto a fresh install that had never actually subscribed, and that phone silently stopped getting broadcasts. I took the record out of backup and out of device transfer, made the app rejoin the topic once every time it runs regardless of what the record says, and shipped it that afternoon in version 1.92.3.

## A blog that waits for its broadcast

The blog went live on 9 December with somewhere between 53 and 58 posts. It publishes each announcement's text automatically once that announcement has actually been sent in the app, controlled by a date setting called `BLOG_AS_OF`. That means I can write scheduled announcements well ahead and keep them in the main branch of the code without them appearing on the website early.

The release itself works as a chain. Each day's version of the site is built and staged ahead of time, and it carries a sha256 fingerprint of the live site it expects to replace, a short code computed from every file that changes completely if even one byte differs. A timer fires every 15 minutes from 09:05 UTC and does nothing until the matching broadcast shows as posted. If the live site has changed since staging it refuses and alerts me. Otherwise it swaps the new site in, checks that the new post's page answers normally, and rolls back to the previous site if it doesn't.

## The cost of failing safe

In other words, every layer of publishing is built to stop rather than guess. There's the flag that starts off, the dry run before every post, the operation id that makes retries harmless, the fingerprint that guards each swap and the automatic rollback. On top of those, the chain refuses to go on if an earlier post was missed.

That safety has a price, which is brittleness. If one broadcast is skipped or never gets scheduled, every blog release after it stops until I step in and sort it out by hand. I accepted that knowingly, since a blog that stops and waits does less harm than one that publishes out of order.

Today it's live and running, with broadcasts scheduled three days apart through December and five December posts staged on their timers. The welcome post promised "a few posts a month at most", and December has ten, which was my own call.
