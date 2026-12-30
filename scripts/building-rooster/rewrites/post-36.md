Title: How my small server went from 200 people to 5,000
Hook: With 3,000 people online, sending a message got painfully slow. The cause was a careless habit in my own code, and fixing it made sending about 840 times faster.

When I first put Rooster online I rented a small, cheap server and told it to let in 200 people at a time. Where did 200 come from? I made it up. It felt safe.

By the end of October I wanted a real number. If somebody shared the app and a few thousand people showed up, would it hold? I'd rather find that out on a quiet Thursday than on the day it happens.

## Inventing 3,000 people

I wrote a small program that pretends to be a crowd. It makes thousands of fake accounts, connects them all and has them chat with each other while I watch how long everything takes. It runs on a separate machine, so no real person ever noticed.

With 3,000 of them online, a normal message took more than a second to send. One in twenty took over six. If you've ever stared at a message that won't go, you know how long six seconds is.

The odd part was that the server wasn't busy. It was mostly sitting there.

## The queue

You know the line in a chat app that says when somebody was last online? Every time a phone checked in, my server wrote that down. Fair enough. But the way I'd built it, writing down one person's time meant writing out the entire list of people again, all 6,000 accounts, from the first to the last. While it did that, everybody else had to wait.

With a few friends testing, you'd never notice. With 3,000 people, it was rewriting the whole book dozens of times a second, and every message stood in the same line.

{{diagram}}

Now it makes a note that something changed, and once a second it writes everything down in one go. The important things, like passwords and new accounts, are still saved right away. If the server dies at a bad moment, the worst you lose is one second of "last seen".

## What it can take now

The same crowd, the same machine, and a message went from more than a second to under two thousandths of one. Nobody got turned away and nothing got lost.

After that I let in 5,000. It held, on the same small kind of server I was already paying for. I had been close to renting a bigger one, and it would have been just as slow, only more expensive.
