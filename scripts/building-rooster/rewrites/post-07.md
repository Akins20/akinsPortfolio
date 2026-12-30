Title: The app kept crashing and my reports said it was fine
Hook: Testers told me Rooster crashed all the time. My own dashboard had counted three crashes. The testers were right, and it took me two months to find the cause.

In August, Rooster crashed on somewhere between 40 and 90 percent of the times you opened it fresh. You tapped the icon, saw it for a moment, and it was gone. I found a cause, fixed it, tested it and moved on, quite pleased with myself.

In October people were still telling me it crashed constantly. I looked at my dashboard, which counts these things. It said three. Three crashes, in total.

## I believed the wrong one

It's tempting to trust a dashboard. It has numbers on it. But several people who don't know each other were describing the same thing, and I'd rather look silly than ignore that.

My reporting was only watching the part of the app I had written. These crashes happened deeper down, in a piece of software I use to keep your messages locked on the phone. When that part fell over, it took the whole app with it before my reporting had a chance to write anything down. So the dashboard wasn't lying. It just never saw anything.

The phone itself keeps a record of every crash, whoever caused it. I should have looked there in August. Every entry pointed to the same place.

## It wasn't my code this time

The software I was using had a known fault. If the phone's memory was a bit messy and you asked for a lot of messages at once, it could trip over itself. The people who make it had already repaired it in a newer version. I was on the old one.

Opening the Calls tab was the easiest way to make it crash. Before the update it crashed three times out of three. After the update I opened it three times and it just sat there and worked. Nobody lost a message, and the fix went out the same day, 5 October.

## What August cost me

The thing I "found" in August was wrong. I'd convinced myself that two parts of the app were getting in each other's way, so I made them take turns. The crashes became rarer in my tests, and I took that as proof. What I'd really done was make the app slower for two months, for nothing.

I undid that, and I changed how I listen. The app now also reads the phone's own record, so I hear about crashes from the deep parts, about freezes, and about launches that never finish. And before I update that piece of software again, I try it on a spare phone first, because a bad update there could wipe somebody's messages.
