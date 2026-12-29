Title: Content checks for public statuses when the AI is down
Hook: When the AI check cannot run, a public status goes up as pending, stays off the website and is checked again every five minutes.

Rooster's Status began like WhatsApp's: photos and short videos for your contacts, gone after a day. In late October I rebuilt it with full-screen statuses that you swipe through. A status posted to "Everyone" can be found by strangers, so it needs a content check.

The check uses Google's Gemini. It looks at the picture, or the first frame of a video, and the text, and answers yes or no for each kind of unsafe content. My code decides what to refuse. Statuses for contacts or selected people are never sent to the model.

## The first version refused too much

The first version shipped on 30 October, together with comments on statuses and lifespans of up to two weeks. If the check gave no answer, the status did not go to Everyone. Free checks ran first, and the paid ones had an hourly limit so that repeated attempts could not run up a bill.

My main AI key was returning 402 because the prepaid credits had run out. The backup key returned 429, too many requests. I could not top up at that point, so almost nobody could post to Everyone.

## Pending statuses

About an hour later I changed it. If the model gives no answer, the status goes up and is marked as pending. A pending status is not shown on the public website.

Every five minutes a background job takes the oldest pending statuses in small batches and asks the model again. A flagged status is moved from Everyone to contacts only. The job stops at the first failure, and after any failure the check pauses for five minutes.

If the model answers while you post and flags the status, it is refused for Everyone.

This leaves a gap. Until the next successful check, an unsafe status can be seen by the author's contacts in the app. I accepted that and noted it with the date in the code.

## Age rules

Three days earlier I had added a birth year, asked once and never sent back to the phone. A year does not show whether someone has had their birthday, so anyone turning 18 in the current year counted as under 18. They could not post to Everyone. A message request from a stranger to them was dropped without notice, because a refusal would have told the stranger that the account belonged to a minor.

Anyone can also report a status without having a social profile.

On 2 November I made the app 18 and over, because Gemini's terms do not allow apps likely to be used by people under 18. Sign-up asks for birth year and month and refuses anyone under 18 before anything is stored. The older rules are still in the code.

## Video quality

The first version limited status videos to 540p. The server has one processor and would have encoded every 1080p video again. Videos that the app exports at 1080p are now copied without re-encoding. Statuses are limited to 30 seconds, which keeps data use down.

The same release added comments one level deep, "reply privately", which sends a normal message quoting the status, and share links with a preview card.

## The spend meter

On 2 November I also added a meter that records the cost of every AI call from its token count. At $5 a day it stops AI calls until midnight UTC, and it warns me at 80 and 100 percent. The status checks count towards it. With this meter I would have known a week earlier that the credits were gone.
