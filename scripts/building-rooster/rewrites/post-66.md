Title: I was wrong twice about the same crash
Hook: Rooster was crashing for testers nearly every time they opened it. I had a theory, and I fixed it, and it was the wrong one. Then I had another.

In August I put out a version of Rooster that closed itself as soon as you opened it. Not always. Somewhere between four and nine times out of ten, which is almost worse, because now and then it seemed to be fine.

There was no useful message. All I could see was that it happened while the app was reading your messages from the phone's storage.

## Theory number one

One line in the log looked as if something very large was stuck in there. A picture in the wrong place, perhaps. That made sense to me, so I wrote something that cuts everything down to a sensible size.

It still crashed, so I cut more. When that didn't help either, I cut even more, every time the app started.

Only then did I measure how big things really were. The largest was tiny. There had never been anything to cut. I'd been trimming a hedge that wasn't there.

## Theory number two

Next I thought that the app might be reading and writing at the same time and tripping over itself. So I made them take turns. I tried it 15 times and it opened 15 times. Before that it had been 6 out of 10.

I was very relieved, and I wrote it all down for the next time.

## The next time

In October it came back, with everyone neatly taking turns. My second theory had made the problem rarer and hadn't touched the cause. The fault was in a piece of software from somebody else that I was using, and there was a newer version of it that didn't have the fault. I updated it and the crash was gone.

And there was a bill for theory number one. All that cutting was still happening each time the app started, and it had been slowing everyone down.

I've thought about what I'd do differently. The measuring took a few minutes. If I'd done it before the fixing, I'd have saved myself a whole theory. "It would make sense" isn't the same as "I looked", and I still have to remind myself, usually when I'm in a hurry.
