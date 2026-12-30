Title: How I kept the app simple enough for one person
Hook: I'm the only one who gets up when Rooster breaks. That decided nearly everything about how I built it.

A big company can afford a complicated system, because there's always somebody awake who understands their corner of it. I have me. If something breaks at three in the morning, I'm the one squinting at the screen.

So for every part of Rooster I asked how much looking after it would need.

## On the phone

I built the Android app with Google's own tools and skipped the ones that promise one app for every kind of phone. A messaging app has to ring when it's closed, use the microphone, lock your messages and send notifications, and I wanted to be as close to the phone as possible for that.

I also decided it should run on older phones, back to ones from 2017. Plenty of people I know don't buy a new phone every year. If your messaging app doesn't run on your friends' phones, you don't have one.

## On the server

Everything on the server was one program I could copy over and start. If it fell over, it got up again by itself. Messages went into one file right next to it. It isn't fancy, and I knew it had a limit, but the limit was far away and I decided to worry about it when I got there.

When I added the public side with posts and followers, I gave it a separate program. If a post goes wild one day, your private messages shouldn't have to feel it.

## What broke, and what didn't

I'd been keeping an eye on that message limit from the start. It behaved itself.

What broke was a list. Each time somebody used the app, the server wrote down when they'd last been online, and it rewrote the entire list to do so. With 3,000 pretend people, sending a message took more than a second. I fixed that and it became almost instant.

A week later the server froze. Something had gone wrong halfway through a job, and the job was left hanging with the door locked behind it. Nobody else could get in, while my health check reported that everything was fine. I went through the code and found 52 places where that could happen. Now a job that fails lets go, and if the server ever gets stuck again it notices within half a minute and restarts.

Neither of those was the thing I'd been worrying about. Being simple didn't prevent them. It did mean I could find them on my own.
