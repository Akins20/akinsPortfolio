Title: Making the phone ring when the app is closed
Hook: On the first day of calls, you could only be reached if you already had Rooster open. Ringing a phone that's asleep took some persuading.

A phone call has one job before anything else, and that's to ring. On the first day of calls in Rooster, mine didn't. If the app wasn't open on your screen, somebody's call arrived as a quiet little line of text, somewhere between a newsletter and the weather. You couldn't even answer it.

So the next thing I built was the ring.

## Waking up a sleeping phone

When you haven't used an app for a while, Android puts it to sleep. My server can send it a nudge, and the app gets a short moment to do something with it. In that moment Rooster now rings, vibrates and shows you who's calling, with a button to answer and one to decline.

It has to know everything about the call from that one nudge, because it was asleep and hasn't heard anything else. So the nudge carries it all, and the app puts it aside until the call screen is ready.

## The extra step

If you decline, the app tells my server and goes back to sleep. You never see it open.

If you answer, it opens first and only then turns on your microphone. That's one step more than I'd like, but Android doesn't allow an app to switch on a microphone from the background, and I agree with Android on that. Before I did it this way, answering closed the app.

{{screenshot}}

On newer phones you may get a banner at the top of the screen instead of the full picture, the kind a normal call shows. That's Android being careful with apps it doesn't know as phone apps. You can still answer from it.

## Phones that rang for ever

I tried it on a real phone and was pleased with it. Then the odd cases turned up, one by one.

In August I found that if nobody answered, a phone could keep ringing without end. In November I found that a phone rang for 60 seconds while my server had given up after 45, so for a quarter of a minute you could answer a call that didn't exist any more. Now both stop at 45.

And if you said no when the app asked for your microphone, it used to hang up on the caller. That's rude. Now it keeps ringing and asks you again.
