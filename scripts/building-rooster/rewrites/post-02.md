Title: Why my assistant stays out of your other apps
Hook: I could have built an AI that taps around in the apps on your phone. It would have broken the rules and failed far too often, so I built something calmer.

You've probably seen the videos. Somebody tells an AI to order food, and the phone starts tapping by itself, opening apps and filling in boxes. It looks great, and when I started Rooster I had to decide whether I wanted to build that.

I didn't.

## What bothered me about it

On Android, the only way to do it is through a feature made for people who can't see the screen or can't press the buttons. Google doesn't allow it for an AI that acts on its own, and I think that's fair. The big messaging apps don't allow AI helpers inside them either.

Then there's the part the videos leave out. It fails somewhere between one time in ten and one in seven. A button moves, something pops up, a page loads slowly, and the AI taps the wrong spot. I wouldn't hire a person who got it wrong that often, and I certainly wouldn't give them my phone.

## What I built

Rooster's assistant works inside Rooster, with features I made for it. When it needs another service, it goes through the entrance that service offers to other programs. It was a lot more work. But nobody can switch it off from under me, and it doesn't break because somebody at another company moved a button.

It also doesn't take orders from strangers. If a web page or a message contains instructions for the AI, it ignores them. And before it sends anything, the app checks who it's going to.

## Letting it help with the phone

In November I gave it a few things on the phone itself: your calendar, alarms, battery, contacts and roughly where you are. Each one has its own switch, and they all start off.

If it wants to change something, like adding an event, it asks. If you want to call somebody, it opens the dialer with the number filled in, and you press the green button. The same goes for texts and directions. Your text messages, your call history and the notifications from your other apps are off limits. They're none of its business.

## A silly mistake

The first version had its questions in the wrong order. If your calendar was switched off and you asked it to move a meeting, it would politely ask for your permission, you'd say yes, and then it would tell you it couldn't. I'd be annoyed too.

I fixed it two minutes later. Now it finds out whether it can do the thing before it asks if it may. People who get asked pointless questions stop reading them, and I need them to read the ones that matter.
