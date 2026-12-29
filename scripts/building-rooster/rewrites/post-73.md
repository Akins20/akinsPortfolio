Title: Verification emails arrived but people could not sign up
Hook: A resend cancelled the first code, a mistyped address had no way back, and one test phone raised false alarms. All three are fixed.

On 3 December new Rooster accounts were not getting past email verification. A dashboard alert had reported failed sends for days, so I started with the email.

## The email worked

Rooster sends its codes through an email provider over SMTP, on port 587 with STARTTLS. Port 465 would not work, because it expects encryption from the first byte and the Go library I use does not support that. Every code had been sent and delivered, so the fault was in the steps after that.

## A resend cancelled the first code

"Resend" replaced the code on the server, so the code in the first email stopped working. Emails can arrive out of order, and people type the one they see. On 1 December a new account got two emails 85 seconds apart, entered both codes, and was refused twice.

The earlier code now stays valid until its own expiry. The server keeps a hash of it next to the new one.

## A typing mistake in the address

On 3 December someone signed up with an address at "gmali.com". The codes could not arrive, and the only way out was to sign out and start again.

You can now change the address while the account is unconfirmed. Sign-up asks "Did you mean gmail.com?" if a domain is one letter off from a common provider. Real domains such as hotmail.ca are left alone. The screen also says that codes sometimes land in Spam or Promotions.

## The emails themselves

The subject is now "NNNN is your Rooster code", so the code is visible in the notification and two emails do not merge into one thread. Each email has Date and Message-ID headers. Without them it is more likely to be marked as spam.

Addresses such as example.com or any ending in .test are refused before sending and counted separately. On 1 December four of them, from test accounts, had been counted as failed sends.

## The false alert

The alert about failed sends came from one phone. It was a debug device of mine with 3 stuck messages, which it reported again each time it connected. Play Store installs of that version had no failures.

The alert now needs failures from at least two phones that are not debug builds.

## Four digits

On 28 August I shortened the code from six digits to four. Four are quick to type and easier to guess, with ten thousand possibilities.

A code stops working after 5 wrong tries or 15 minutes, and each account can request a limited number per day. With the earlier code still valid, a guess can match either of two. Together the limits keep the chance of guessing a code at about 1 in 100 per day. I accept that for a code that confirms an email address. The code for resetting a password has six digits, and a note in the code says that the number of tries must not go up unless the code gets longer.

The changes were pushed on 3 December. The server now counts every send outcome, so I can see where people stop.
