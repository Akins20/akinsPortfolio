Title: Finding slow queries in a single-connection SQLite app
Hook: One slow query blocks every user when the server has one database connection. I removed N+1 queries and a full-table search in Rooster 1.83.0.

Rooster's messenger keeps its data in SQLite and uses one connection to it. SQLite allows one writer at a time, so I chose a single connection to keep the code simple. The side effect is that a slow query delays everyone, because all other queries wait for it to finish.

On 21 August I read the database code for the requests every user makes in every session. I looked for two things: N+1 queries, where a list is loaded with one query and then one more per item, and table scans, where the database reads every row because no index fits.

## The chat list

This request was the slowest. For each conversation it asked for the members, and then asked again for your role, which the list already contained. That made one query plus two or three per conversation, each time the app started or reconnected.

It now loads the members of all conversations in one query and uses the role it already has. Only a group admin costs one extra query.

## Online status

When someone comes online or drops off, the server tells their contacts. For each contact it read that person's own privacy setting again, and then the contact's setting.

The person's own setting is now read once, before the loop. If they hide from everyone, the work stops there, and otherwise the contacts' settings come in one query.

## Message search

Server search used a pattern that starts with a wildcard, so the text can match anywhere in a message. An index cannot help with that. Each search read the entire messages table and blocked every other request until it was done.

The new query starts from your memberships, the list of conversations you are in, and then reads only the messages in those. Both steps use an index. I wrote it with a `CROSS JOIN`, which in SQLite fixes the order of the tables. `EXPLAIN QUERY PLAN` shows how SQLite will run a query, and it confirmed that the messages table is no longer scanned. The results and their order are the same as before, and I did not need a new index.

## Permission to post

On every message sent, the check for permission to post read the conversation twice. It now reads it once.

## Why there is no full-text index

SQLite has full-text search built in, called FTS5, but the server stores message bodies encrypted, so the index would contain only ciphertext. Proper search runs on the phone, where the messages are readable, and the server's search stays limited.

The first server fixes were deployed that morning, and all of it was in version 1.83.0 the same day.

In November a different problem appeared on the same connection: a transaction that was never closed blocked the messenger completely.
