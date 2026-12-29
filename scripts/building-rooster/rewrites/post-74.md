Title: A read-only official account and a self-publishing blog
Hook: Rooster's official chat has one member, and everyone else can only read. A timer publishes each blog post after its announcement is sent.

WhatsApp and Telegram have an official account in the chat list that posts news and cannot be answered. The server side of Rooster's official account went live on 4 November, behind a feature flag that was turned off.

## One member

The official chat has a single member, the account itself, and everyone else reads it without joining. The server already checks membership before allowing writes to a chat, so readers are blocked without new code, and I added two extra checks on top.

The server only writes a row for you when you act, such as muting or pinning the chat. A new account sees the chat with no row created.

I write the posts with an admin tool on the server. It asks for a reason and a name, limits the posts per day, and always shows a dry run first. A dry run shows what would happen and sends nothing. The end-to-end test of the tool found a deadlock in the pin count before release.

The dry run also showed that notifications contain the raw text. Markdown such as `*bold*` would have appeared with its asterisks on the lock screen. I now write titles as plain text.

## Scheduled posts

Since 17 November posts can be scheduled. The server checks a table every 15 seconds, together with the messages people schedule themselves. Each post has an operation id, which is also the id of the post. If the server stops halfway and tries again, it finds the existing post and does not send a second one. A post that is more than 3 hours late is marked as missed.

The dry run shows the time in London, Lagos and UTC. A post can have one photo or one video, which also appears in the notification.

## Reinstalled phones got no posts

The app stores whether it has joined the push topic for official posts, and Android's backup included that record. After a reinstall, the backup said "already joined" on a phone that had not. I took the record out of the backup and the device transfer. The app now joins the topic once each time it runs. This was in version 1.92.3 the same afternoon.

## The blog

The blog started on 9 December with between 53 and 58 posts. A date setting, `BLOG_AS_OF`, controls which announcements are visible, so I can write them early and keep them in the main branch.

Each day's version of the site is built in advance. It contains a SHA-256 hash, a fingerprint of the live site it will replace. A timer runs every 15 minutes from 09:05 UTC and waits until the announcement has been posted. Then it compares the hash, swaps the site and opens the new page to check it. If the live site has changed since the build, it stops and alerts me. If the new page does not load, it puts the old site back.

## What happens after a missed post

If one announcement is missed, all later blog posts wait until I fix it. I prefer that to posts in the wrong order.

Announcements are scheduled three days apart through December, with five blog posts ready. The welcome post promised "a few posts a month at most". December has ten.
