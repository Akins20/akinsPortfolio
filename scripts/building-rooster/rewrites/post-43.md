Hook: My messenger's whole database runs through a single connection, which means there's no such thing as a slow query that only slows down one person. Every slow search is a small outage for everyone, and in August I went looking for them.

The messenger stores its data in SQLite, a database that lives in one file on the server, and the server talks to it through exactly one connection. A connection is the open line the code uses to ask the database questions, and having only one means every question waits its turn, like a shop with one till. I chose that on purpose, because SQLite only allows one writer at a time anyway and a single line keeps things simple and safe, but it changes what "slow" means. When a query takes a long time, it doesn't just keep one person waiting. Everyone with a question queued behind it waits too, whatever they were trying to do.

## Small habits, multiplied by everyone

So when I ran a performance audit of the paths every person hits in every session, on 21 August, I read the server's database code with that in mind. Two patterns that most developers would file as minor were, in my setup, hazards for the whole system.

The first is called an N+1 query. It happens when code fetches a list with one query and then goes back to the database once for every item on that list, so the list costs one trip plus another for every item on it, instead of one or two in all. On a big database with plenty of connections that's wasteful, but on a single connection every one of those extra trips holds the line while everyone else waits.

The second is a table scan, where the database has no shortcut to the rows it needs and so reads every row in the table to find them. Databases avoid that with indexes, which work like the index at the back of a book, letting them jump straight to the right page instead of reading the whole thing.

The worst offender was the request that loads your chat list. For every conversation it asked who the members were, one conversation at a time, and then asked again what you were allowed to do there, re-checking your role even though the list had fetched it moments before. That worked out at one query plus two or three more for every conversation you had, and it ran every time anyone opened the app fresh or reconnected. I rewrote it to fetch every conversation's members in one batched query and to work out your rights from the role it already had, so only an actual group admin costs one extra query.

Presence, the little "online" indicator, had the same shape in a different place. Whenever someone came online or dropped off, which happens constantly as phones lose and regain signal, the server told each of their contacts, and for every single contact it re-read the broadcaster's own privacy setting and then that contact's setting, one by one. I moved the broadcaster's setting out of the loop so it's read once, made the whole thing stop early if they've chosen to hide from everyone, and fetched all the contacts' settings in one query.

## The search that froze everyone

The scariest one was message search on the server. It looked for matching text across the entire messages table, every message from every person, using a kind of pattern match that starts with a wildcard, meaning it could match anywhere inside the text. No index can help with that, so every single search read the whole table, and since the server had one connection, every search froze every other person for as long as it ran.

The fix was to change which table the search starts from. Instead of starting with all messages and filtering down, it now starts with your memberships, the list of conversations you belong to, and only then looks at the messages inside those conversations, both steps riding an index. I used a CROSS JOIN, a way of writing the query that forces the database to start from memberships rather than letting it choose its own order and possibly choose badly. Then I checked it with `EXPLAIN QUERY PLAN`, which asks SQLite to describe how it will run a query without running it, and the answer showed both tables being searched by index and no scan of the messages table at all. The results came back the same as before, in the same order, with no new index needed.

The smaller fixes followed the same morning. The check that decides whether you're allowed to post in a conversation had been reading the conversation's details twice on every message sent, and it now reads them once. That's a tiny saving per message, but it sits on the path every single send walks.

> Every search froze every other person for as long as it ran.

## The index I chose not to build

One thing I deliberately didn't build was proper full-text search, the kind SQLite offers through a feature called FTS5, which builds a special index of every word so searches are instant. It's the obvious answer to slow search, but it would have been useless here. Message bodies are stored on the server as encrypted envelopes, sealed so that only the people in the conversation can read them, which means a full-text index would have been an index of scrambled ciphertext, and nobody searches for gibberish. Real search happens on the phone, where the messages exist as readable text, so I accepted a weaker search on the server rather than maintain a pointless index.

All of this shipped the same day in version 1.83.0, alongside changes to the app itself, and the first batch of server fixes had been deployed and health-checked that morning. The governing idea was simple. The single connection is the constraint that matters, so my job is to keep anything from holding it a moment longer than it must, and to prefer queries that ride an index over ones that read whole tables.

Looking back, that idea was the same one that bit me in November, when something held the connection and never let go, and the whole messenger stopped while its health check stayed green. In August I'd been worrying about queries that held the line for too long. I hadn't yet met one that held it forever.
