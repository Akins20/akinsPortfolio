Hook: Messages barely went through, videos wouldn't move at all, and a small test upload gave up after four minutes. All the while, the one check that was supposed to tell me the server was in trouble kept saying everything was fine.

On 6 November the reports didn't make much sense together. Messages were sending only now and then, images only sometimes downloaded, and videos would neither send nor download at all. I tried it myself on a test phone, holding the app open in front of me while it uploaded a 1.25 MB video, which is a small clip by any standard, and after four minutes it timed out. Meanwhile the server, looked at from the outside, was perfectly healthy.

## The light that stayed green

That "healthy" came from my health check, which is a tiny address on the server that answers "I'm fine" when asked, so that my monitoring and the machinery that restarts crashed services can tell whether it's alive. It kept answering through the whole episode, and to understand why, you have to know one design decision I'd made on purpose.

The messenger keeps its data in SQLite, a database that lives in a single file rather than running as a separate program, and the server talks to it through exactly one connection. A connection is the open line the code uses to ask the database questions, and having only one means every request takes its turn on the same line. I chose that deliberately, since SQLite only allows one writer at a time anyway and a single connection keeps things simple, but it carries an obvious risk, because if anything grabs that line and never lets go, everyone else waits behind it for good.

So I went around the front door. Normally all traffic reaches the server through a reverse proxy, a gatekeeper program that receives requests from the internet and passes them inside, and I wanted to rule it out, so I asked the server directly from the machine it runs on. The chat list request hung for somewhere between 15 and 25 seconds without a reply, and so did a tiny file upload. Then I asked an address that reports the app's limits and touches no database at all, and it answered in under a millisecond.

That told me what was wrong. The server itself was fine, but the database connection was held by something that wasn't giving it back. It also explained the health check, which had kept passing because it never asked the database anything, so it was checking the one part that wasn't stuck. For this kind of failure, my health check meant nothing.

## Fifty-two doors left open

The likeliest culprit was a transaction left open. A transaction is a bundle of database changes that either all happen or none do, and it holds the connection from the moment it begins until it's either committed, which means saved, or rolled back, which means cancelled. If the code hits a panic, which in Go is a sudden crash of one piece of work, or simply returns early because something went wrong, and nobody rolls the transaction back, it stays open and keeps the connection with it.

Go has a neat way to guard against that, a line that says "whatever happens on the way out of here, roll this back", which costs nothing if the transaction has already been committed. When I went through the code and counted, 52 of my 56 transactions didn't have it, which meant 52 places where one bad moment could lock the whole app.

I never found out which of them actually did it, and I'd rather admit that than pretend. Restarting the server by hand cleared the problem straight away, which was good for everyone using the app but bad for the investigation, because the evidence vanished with the old process. I'd hoped to send it SIGQUIT first, a signal that asks a Go program to print a snapshot of everything it's doing before it exits, but that signal was blocked, so I couldn't get the snapshot while it was stuck.

## A watchdog instead of a perfect lock

That pushed me towards a different goal. Rather than trying to make a single-connection database perfectly leak-proof, which I couldn't promise, I decided to make it heal itself, and the fix went out that same morning in two parts.

First, every transaction now has that roll-back-on-the-way-out line straight after it begins, which closes the common leak. Second, I added a watchdog, a small loop that runs alongside the server and keeps an eye on the database. Every 30 seconds it tries to get hold of the connection and gives it 20 seconds to respond, and after three misses in a row, about a minute and a half of being stuck, it writes the stack of every goroutine to the log. A goroutine is one of the many small strands of work a Go server runs at the same time, and its stack shows exactly what that strand was doing, so the dump names whoever is holding the connection. Then the watchdog shuts the server down on purpose, and systemd, the part of Linux that keeps services running, starts a fresh copy because it's set to restart anything that fails. A slow query that eventually works never trips it, since one success resets the count.

As it happened, the idea of a stuck connection came back that very afternoon. I was writing the first test for a new feature that shows when a message was delivered and read, and the test hung. A check inside it was asking the database a question while an earlier answer was still open on the only connection, so it waited forever, the same freeze as the morning's, only this time caught by a test before it reached anyone. The fix there was simply to finish reading the first answer and close it before asking the next question.

> For this kind of failure, my health check meant nothing.

## What I didn't fix

I should be honest about the limit of all this. The single-writer design still means that one leaked transaction can freeze everyone at once, and I didn't remove that constraint here, since that's the eventual move to Postgres, a database built to handle many connections at once. What I bought was prevention and detection, so a leak is far less likely, and if one gets through, the server restarts itself within a couple of minutes instead of waiting for me to notice.

The notes I keep for running the server now say what to look for. If the main service has restarted and every route that writes was failing, the lines in the log just before the restart will hold the goroutines the watchdog printed, and that output is what to keep for the fix.

The health check, for what it's worth, still says "I'm fine" whenever it's asked. I just no longer take its word for whether anyone can send a message.
