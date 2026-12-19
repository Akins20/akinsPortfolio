Hook: New sign-ups were stalling, and everything pointed at the verification emails not sending. The emails were arriving fine, and the people who received them still couldn't get in.

On 3 December I sat down to fix what I assumed was broken email. New accounts weren't getting past verification, the step where the app emails you a short code and you type it back in to prove the address is really yours, and an alert on my operations dashboard had been saying for days that sends were failing. It all pointed at the mail, and the mail turned out to be the one part that was working.

## The mail was never the problem

The app sends its emails through a transactional email provider, a service built for one-off messages like codes and receipts rather than newsletters, and it hands them over using SMTP, the standard way mail servers pass messages to each other. The connection uses port 587 with STARTTLS, which means it starts as a plain connection and then upgrades itself to an encrypted one. That detail matters more than it sounds, because the other common choice, port 465, expects encryption from the very first byte, and the Go library my server uses only does the upgrade style, so 465 would have failed outright. When I checked, every code had gone out and been delivered.

So the leak was somewhere after delivery. In other words, the problem wasn't the email but the funnel, which is the series of steps someone has to get through from opening the app to having a working account, each one a place where people can drop out.

## Three ways to get stuck

The first bug was the cruellest. When someone pressed "resend" because the first code seemed slow, the server replaced the old code with a new one, so the code in the first email immediately became wrong. Email doesn't always arrive in order, and people type whichever code they see first. On 1 December a new account got two confirmation emails 85 seconds apart, typed in two codes, had both refused, and never got in. So now the code from before a resend stays valid until its own expiry, which the server tracks by keeping a hash of the previous code beside the new one, a scrambled fingerprint it can check a guess against without storing the code itself.

The second bug was a typo with no way out. Someone signed up on 3 December with an address on "gmali.com", waited for codes that could never arrive, and the only way forward was to sign out and start all over again. So I added a way to change the email address on an account that hasn't been confirmed yet, and sign-up now asks "Did you mean gmail.com?" when a domain is one slip away from a common provider. It leaves genuine regional domains such as hotmail.ca alone, and the verify screen now also mentions that a missing code is usually sitting in Spam or Promotions.

The third was a set of smaller mechanical problems. The subject line became "NNNN is your Rooster code", with the code first, so it shows up in the phone's notification without anyone having to open the email, and two of them no longer fold into one thread. Every message now carries Date and Message-ID headers too, small labels the mail standard expects, since mail missing them gets scored as spam by the receiving side. Finally, addresses on domains reserved for examples and testing, such as example.com or anything ending in .test, are now refused before sending and counted separately. Four of them, from test accounts, had been showing up as "emails failed to send" on 1 December.

## The alarm that cried wolf

That still left the alert that had sent me looking at email in the first place. It had been warning for days that a release had made sends worse, and when I traced it, every failure came from a single phone, one of my own debug devices, which had 3 messages stuck in it and re-reported them every time it reconnected. Meanwhile every install of that version from the Play Store had failed nothing at all.

So I changed the rule. A release now only counts as a send regression when failures come from at least two phones that aren't debug builds, which means one noisy test device can no longer cry wolf and send me chasing a bug that doesn't exist.

## Why four digits is enough

There's one decision in here that deserves to be stated plainly, because it looks like a weakness. The verification code is only four digits, and it had been since 28 August, when I shortened it from six, and my own note in the code calls four digits quick to type. A four-digit code is far easier to guess than a six-digit one, since there are only ten thousand possibilities instead of a million.

The reason it's still safe is that two limits do all the work. A code is burned after 5 wrong guesses, and it expires after 15 minutes, and on top of that the server caps how many codes one account can request in a day. Keeping the old code alive after a resend does double the odds of each guess, since a guess can now match either of two codes, and I wrote that down beside the change. Even so, the daily caps keep the chance of guessing a verification code at about 1 in 100 a day. That's acceptable for a code that only proves you own an inbox, which is why the password reset code, which hands over a whole account, stays at six digits. I also left an explicit note in the code never to raise the number of tries without lengthening the code again.

The server and app fixes were pushed that same day. Underneath them sit counters for each outcome of a send, a reserved address among them, so the verification funnel is something I can actually watch. The next time someone tells me emails aren't sending, I won't have to guess, because I'll be able to see the exact step where people stop.
