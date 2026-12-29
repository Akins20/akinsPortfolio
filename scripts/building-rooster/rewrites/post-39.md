Title: Why I did not run several copies of my chat server
Hook: Each copy kept its own list of connected phones, so a second one would have lost messages. I made single restarts safer and shorter instead.

On 29 October I planned to move Rooster to a faster machine and run several copies of the server there. With two copies, one can serve people while the other restarts, so an update would cause no downtime. The old server, which had a very large disk, would keep the files.

The next morning I checked what one copy holds while it runs, and dropped the plan.

## State in memory

Each copy keeps three things in its own memory: who is online, which calls are running, and which socket belongs to which phone. A socket is the connection a phone keeps open to receive messages.

A second copy cannot see any of it. If you are connected to copy A and your friend to copy B, your message reaches A, and A does not know your friend is online. Calls would fail for the same reason. Both copies would also write to the same SQLite file, which allows one writer at a time.

## Files and databases on the storage server

I had also thought about putting the databases on the old storage server. It was an ocean away from the new machine, and the server queries its database many times for each message. Every query would have crossed the ocean and back, which turns a 1.6 millisecond send into hundreds of milliseconds.

Files are fetched once, so distance matters less. I decided the storage server could hold files, while the databases stayed local.

## A handover between two versions

I still wanted updates that people do not notice. One idea was a handover: the new version starts next to the old one, the reverse proxy sends new connections to it, and the old one finishes its calls and stops.

The server had no clean way to stop at that point. When told to shut down, it exited at once. A message in progress was lost, and phones waited for a timeout before they reconnected. I estimated a day of work for a clean stop.

Running several copies would take several days. Sockets would have to be shared through Redis, an in-memory store, with calls routed to the copy that owns them and messages moved from SQLite to Postgres. One machine had just tested above 5,000 people, so there was no need yet.

## Clean shutdown, 13 November

I did not build the handover, but on 13 November I added a clean shutdown to the server. It finishes the requests in progress, saves what it holds in memory, and closes each socket with a "going away" message. The app reconnects as soon as it gets one. All of this has five seconds, because one long AI reply could otherwise hold up a deploy.

## Safer deploys, 27 November

The deploy still stops one version and starts the next. Before that, it runs the database changes on a copy of the database and aborts if they fail. Afterwards it checks that the health check reports the new version. If the new build does not start, the old one is put back.

The first version of this had a bug. Deploying the same build twice overwrote the saved copy of the old build. I fixed that an hour later.

During the restart, the reverse proxy now holds requests that only read data until the server is back. On my own machine, 31 of 60 such requests failed during a three-second restart without this setting, and none failed with it. Requests that write, such as sending a message, can still fail in that gap, because the proxy cannot always repeat them safely.

Each update still costs a few seconds while phones reconnect and fetch what they missed. Several copies are still on the list for when one machine is too small.
