Title: A database deadlock the health check did not report
Hook: One open transaction blocked every request while /health answered normally. I added rollbacks to 52 transactions and a watchdog that restarts the server.

On 6 November messages in Rooster went through only now and then. Images downloaded sometimes, and videos did not send or download. On a test phone, a 1.25 MB video upload timed out after four minutes. The server's health check reported no problem.

## Finding what was blocked

The messenger stores its data in SQLite, a database in a single file, and the server uses one connection to it. SQLite allows one writer at a time, so one connection keeps the code simple. The risk is that a request which never gives the connection back blocks all the others.

I sent requests to the server from the machine it runs on, to rule out the reverse proxy in front of it. The chat list hung for 15 to 25 seconds without a reply. A tiny file upload hung too. An address that returns the app's limits and uses no database answered in under a millisecond.

So the server was running and the database connection was stuck. The health check never touched the database, so it kept answering.

## 52 transactions without a rollback

A transaction groups several database changes so that all of them happen or none do. It holds the connection until it is committed or rolled back. If the code panics or returns early without rolling back, the connection stays locked.

In Go you can put a rollback in a `defer` line right after the transaction starts. It runs whenever the function exits and does nothing after a commit. I counted the transactions in the code: 52 of 56 did not have that line.

I do not know which one caused it. Restarting the server fixed the problem and also removed the evidence. I had wanted to send the process SIGQUIT first, which makes a Go program print what each of its goroutines is doing, but that signal was blocked.

## Rollbacks and a watchdog

The fix went out the same morning, in two parts.

Every transaction now has the deferred rollback.

A watchdog runs beside the server. Every 30 seconds it asks for the database connection and waits up to 20 seconds. After three misses in a row, about a minute and a half, it writes the stack of every goroutine to the log and stops the process. The stacks show who is holding the connection. systemd then starts the server again. One success resets the count, so a slow query does not trigger it.

That afternoon a test for a new feature, delivery and read times, hung in the same way. It ran a second query while the first result was still open on the only connection. I changed the code to finish and close the first result before querying again.

## What is still open

One leaked transaction can still block everyone for a minute or two. Moving to Postgres, which handles many connections at once, would remove that limit, and I have not done it yet.

My server notes now say what to do after such a restart: save the log lines just before it, because they hold the goroutine stacks. The health check still does not query the database, so I no longer use it to decide whether people can send messages.
