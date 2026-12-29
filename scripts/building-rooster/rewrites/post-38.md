Title: How many users one SQLite chat server can hold
Hook: The limit was about 420 messages a second. SQLite allows one writer, and memory and connections had room left at 15,000 open sockets.

After I fixed a file write that slowed down every request, I ran the load test again on 30 October with more users and more messages. I was deciding whether to rent a slightly bigger machine for 500 to 5,000 people online.

## 15,000 connections

The largest run held 15,000 sockets open, one for each of 15,000 people with the app open. They sent 250 messages a second. The median send took 1.6 milliseconds, the server used 1,159 MB of memory, and nothing was refused or dropped.

The test stopped there because of the test machine. Each fake user needs its own outbound port, and the Windows computer I used has 16,384 of them.

Memory grew in a straight line at about 73 KB per socket. That gives roughly 400 MB for 5,000 people and 1.2 GB for 15,000.

## Messages per second

All messages go into SQLite, which lets one piece of work write at a time. I kept 5,000 people online and raised the message rate.

At 416 messages a second the median send took 1.9 milliseconds, whereas at 546 it jumped to 4,262 milliseconds and the slowest one in a hundred took over nine seconds. The server works normally up to about 420 messages a second and is saturated by about 550.

How many people that is depends on how much they write: about 12,000 people online at two messages a minute each, or about 4,000 at six a minute.

I expect the limits to hit in this order. Messages per second come first. The fix is moving messages to Postgres, which accepts many writers. Memory is second and matters only on a small machine. Traffic from photos and videos is third on paper, but with thousands of users it will probably come before the other two.

## What overload looks like

Above the limit the server refuses nothing and logs no errors. All sockets stay open and all messages are accepted, but each send waits longer than the last, up to nine seconds. A user would think the signal is bad. A week later, on 6 November, a database freeze looked almost the same from outside, and the health check did not notice that one either.

## What the test left out

The test machine had a much faster disk than the real server. Every message is a disk write, so the real server will slow down below 420 messages a second. The test had no encryption in transit and no reverse proxy. The network had no delay and no lost packets. Photo and video uploads were not included, and none of the other services on the live server were running.

Before I trust a number near the limit, I have to repeat the test on the real machine.

## What I monitor now

On 13 November I added a Capacity screen to my operations dashboard. It shows how long each write waits for its turn on the database connection and marks anything over 50 milliseconds. When the wait first passes 20 milliseconds at a busy time, I start planning the move to Postgres, because that will take longer than an afternoon.

The dashboard also shows how many people are online, further down.
