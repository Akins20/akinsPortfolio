Title: Security reviews for a social backend, phase by phase
Hook: I built the server for Rooster's social side in nine phases and reviewed each before the next. Most faults found were ways to overload it.

Building the server for Rooster's social side took about a day, from lunchtime on 13 August to the next morning. It covers profiles, following, photos, video, posts, likes, comments, feeds, search, notifications and moderation tools. I split it into nine phases, numbered 0 to 8. Each phase started only when every confirmed fault in the previous one was fixed and checked on the live server.

Each review had two steps. The first listed possible faults: access to private data, overload, faked numbers. The second tried to prove each one. In one phase, four of five findings were the same fault and two other concerns were dropped.

Most real faults were denial of service, where cheap requests keep the server too busy for everyone else.

## Mutes without a limit

In the first phase, muting someone was the only action without a rate limit. A script could have filled the database with mutes. Since then every write has a rate limit, a check of the id's format, and a database link to an existing profile.

## View markers for posts that do not exist

The app reports which posts you have seen, and the server stores a marker in Redis, an in-memory store, so a view counts once. It created the marker for any id that looked valid. Random ids could have added about 30,000 useless markers an hour.

The server now looks up the posts first. They must exist, must not be deleted, and must not be your own. Fifty random ids write nothing.

## Uploads that were never finished

Starting a video upload checked your 2 GB allowance but did not reserve space. By starting uploads and leaving them, one account could have written about 60 GB a day. Space is now reserved at the start, returned on failure, and a background job cleans up abandoned uploads.

## Videos that lie about their length

Videos may be 90 seconds long. The converter believed the length stated in the file, so a file that claimed zero seconds could keep the only processor busy for fifteen minutes. It now stops after 91 seconds of output, uses one thread, and refuses files without a length.

## Sign-in and private routes

Redis is set to never delete data when it is full, because the rate limits are stored there. If the limiter cannot reach Redis, the request is refused.

The social server is a separate program. It asks the chat server who you are, over a private connection on the same machine, and keeps the answer for 60 seconds under a SHA-256 hash of your sign-in token. The token itself is not stored. Blocks are checked fresh before every action, since a review showed that a cached answer could let a follow through within that minute.

The route that sends push notifications has its own secret, known only to the two servers. The reverse proxy blocks it from outside, and the route listens on the local machine only.

## One review of everything

All nine phases were live by mid-morning on the 14th. A final review covered the full server and found around thirteen more faults.

Deleting a post removes its photos afterwards. If the phone disconnected during this, the clean-up stopped and the storage allowance stayed used. The work now continues without the phone.

Lists are loaded a page at a time, and the code did not check whether the database had stopped partway. A failed page looked like the end of the list.

Shares could be faked as well: one account could have shared its own post about 2,880 times a day. A share now counts once per person per day and never for the author.

The social server runs on Postgres 18 and Redis 8, on a machine with 1.6 GB of memory and one processor. I wrote down about twenty rules from these reviews. The one I use most is to filter duplicates and self-made counts when a number is written, before any ranking reads it.
