Title: How an age check locked people out of their accounts
Hook: Two correct rules together locked out anyone who mistyped their birth year. Showing the year already on file and asking for the month fixed it.

On 3 November at a quarter past nine I released Rooster 1.90.0, which made the app 18+ in all countries. It asks for your month and year of birth. Shortly after, I locked myself out with my own test account.

## Two questions

On 27 October I had added a birth year question to Status, where people post short updates. It kept accounts of people under 18 away from messages by strangers and from posting to everyone. It asked for the year only, once, and the answer could not be changed.

The 18+ check needs the month as well. With only the year 2008 you cannot tell if someone has turned 18. Accounts that had answered the Status question had a year and no month, so version 1.90.0 asked them for both. The question could not be skipped, so you could only answer it or sign out.

## The lockout

The server refuses a birth year that differs from the stored one. Someone who once said they were 15 must not be able to say 30 later.

A person who remembered the wrong digit, or tapped the wrong number in the list, got the same refusal. The message said that the answer did not match and that they should write to support. They could not skip the question or change the answer, so they could not get into their account.

My test account had 2000 stored, and when I entered 1990 it was refused.

## The fix

I kept the rule on the server. The server now sends the stored birth year back to the account holder when the month is missing, in a field called `knownBirthYear`. When I built the Status question I had decided that the year would never be sent back, and this is the one exception.

The app shows the year you gave and asks for the month only, so nobody can mistype the year any more. I committed this at half past ten, about an hour and a quarter after the release.

## Users on 1.90.0

The server change alone did not help people who had already updated, because version 1.90.0 does not know the new field and still asks for both.

I had planned a 1.90.1 release for the app change, and it went into 1.91.0, which reached the Play Store on 4 November. The release notes mention "the month-only age question". The lockout was possible for about a day, for people who had answered the Status question that week and then updated to 1.90.0.
