Hook: My plan for updating the server without anyone noticing was to run several copies of it at once. When I traced what each copy would actually be holding, I had to talk myself out of the very thing I'd asked for.

On 29 October, alongside a question about how many people the server could hold, I wrote down a plan for the next step. I'd keep the old rented server, which had a huge disk, purely for storing files, then move the actual work to a bigger and faster machine, and on that new machine I'd run several copies of the server side by side. The point of the copies was updates. If one copy could keep serving people while another restarted with new code, then shipping a change or reshaping the database would never cause a moment of downtime.

## What each copy keeps in its head

The plan looked sensible on paper, so the next morning I traced what a single copy of the server actually holds while it runs, and that's where it came apart. Each copy keeps three things in its own memory, namely who is online right now, which calls are in progress, and which socket belongs to which phone. A socket is the always-open line a phone keeps to the server so that messages arrive the instant they're sent.

None of that is written down anywhere the other copies could see, which matters more than it sounds. Imagine two receptionists at two separate front desks, each with their own list of who's in the building. If you hand a note to the first one for someone who checked in at the second, it never gets delivered, because the first receptionist has never heard of them. That's what would happen to a message sent through one copy to a person connected to the other.

Calls would break in the same way, since a call can't be split across two copies that don't know about each other. Underneath all of it sits SQLite, the database that holds the messages, which lives in a single file and accepts only one writer at a time, so two copies would end up fighting over the same file. The copies looked independent from the outside, but they were hiding shared state that lived in memory, and splitting it in two would have quietly broken chat.

## The databases stay home

I also turned down a related idea, which was to put the databases on the storage server along with the files. The storage server was an ocean away from where the new machine would be, and a database is something the server asks questions of many times for every single message. Each of those questions would have had to cross the ocean and back, which would have turned the 1.6 millisecond median send I'd just measured into hundreds of milliseconds.

So the decision split three ways, and each part had a concrete reason behind it. Files on the storage server were approved, since photos, videos and documents are fetched once and don't mind a little distance. Databases on the storage server were refused, because of that round trip, and several copies now were refused too, because they would break chat on day one.

## The cheap version of the same goal

That said, the goal underneath the plan was a good one, so I aimed at it directly. What I really wanted was updates that nobody notices, and that doesn't need several copies running all the time. My first idea was a handover, where the new copy starts up beside the old one and the reverse proxy starts sending new connections to it. The reverse proxy is the gatekeeper program that receives requests from the internet and passes them inside, and in this plan the old copy would finish its calls, hand its sockets over and stop.

The catch was that the server had no proper way to stop at all. Until then, when it was told to shut down, it simply died on the spot, so a message caught halfway through was lost, and phones sat waiting for a timeout before they noticed the line was gone. I estimated about a day of work to fix that, against several days for true multiple copies. Those would need sockets shared through Redis, a fast shared memory store I already had installed, a way to route each call to the copy that owns it, and messages moved from SQLite to Postgres, a database built for many writers. That bigger project only earns its keep once a single machine genuinely isn't enough, and one machine had just measured comfortably above 5,000 people.

## What I actually built

As it turned out, I never built the side-by-side handover either. On 13 November the server learned to shut down gracefully. When it's told to stop, it now lets the requests already in progress finish, saves what it's been keeping in memory, and closes every socket with a "going away" message, which the app answers by reconnecting immediately. It gives itself five seconds for all that and no more, because a long AI reply still streaming out could otherwise hold every deploy hostage.

Then on 27 November I made the deploy itself safer, and in writing it down I said plainly that two copies serving at once wasn't an option, because one process owns both the sockets and the database. So the new deploy keeps a single stop and start, but protects everything around it. Before touching anything, it tries the new database changes on a copy of the database and stops right there if they fail. Then it insists that the new build answers its health check with its own version stamp, so I know the right code is running, and if the new build never comes up, it puts the old one back. The first version had a bug where redeploying the same build overwrote the rollback copy with itself, which I caught and fixed an hour later.

That left the few seconds of the restart itself, and the reverse proxy covers those now. I set it to hold requests that only read data until the server is back, instead of failing them. When I measured it on my own machine, 31 of 60 such requests failed across a three-second restart without that setting, and none failed with it. Requests that send something, like posting a message, can still fail in that gap, since the proxy can't always safely resend them, and I've left that as a known gap.

> Splitting it in two would have quietly broken chat.

So every update still costs a few seconds of liveness while phones reconnect and fetch what they missed. The several copies I'd put at the top of the plan are still sitting there, waiting for the day one machine runs out of room.
