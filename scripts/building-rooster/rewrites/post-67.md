Hook: I added an 18+ age check to keep the app on the right side of the rules, and the same morning I was locked out by it. All it took was one wrong digit in a birth year.

On 3 November, at a quarter past nine in the morning by the commit's timestamp, I cut version 1.90.0, the release that made the app 18+ in every country it was offered in. An age gate is simply a check at the door, a question about how old you are that decides whether you're allowed in, and this one asked for your month and year of birth. Not long afterwards I was testing the new build on a spare phone with my own test account, and I hit a wall I had built myself.

## Two age questions, a week apart

The wall came from an older question. A week earlier, on 27 October, I had added a birth year to Status, the part of the app where you post short updates that disappear. It was there so that accounts belonging to under-18s could be kept away from messages from strangers and from posting to everyone. That question asked for the year alone, and it was asked once and could never be changed, which was deliberate.

Then the 18+ work arrived and needed more precision, because with only a year you can't tell whether someone born in 2008 has had their eighteenth birthday yet. So the new check required both month and year, and every account that had answered the Status question had a year but no month. When those people updated to 1.90.0, the app asked them again for both.

On its own that would have been a small annoyance, but I had also made the new question impossible to skip. An account made before the age step was asked once, straight after accepting the terms, and answering or signing out were the only ways forward. I'd done that on purpose, since an age question you can wave away isn't much of a gate.

## The rule that was right and still trapped people

This is where it turned nasty. The server deliberately refuses a birth year that differs from the one already stored, for ever, because an account that once said it was 15 must not be able to come back later and answer 30. That rule is correct, and it's the whole point of asking only once.

But think about someone who simply misremembered a digit, or tapped the wrong number in a scrolling list. They'd type their month and a year one off from what they'd given a week earlier, and the server would refuse it with a message saying their answer didn't match the date they'd given before and that they should write to support. Since the question couldn't be skipped and the answer could never be changed, there was no way forward inside the app at all. They were locked out of their own account, with nothing left to try but an email address.

My test account showed it perfectly. It had originally answered 2000, so I tried 1990 to see what would happen, and the refusal came back exactly as it would have for a real person.

## Making the wrong answer impossible to type

I didn't want to loosen the rule, because the rule is what keeps the gate honest. So instead I made the conflicting answer impossible to enter in the first place. When the Status question went in, I'd written down that the year itself would never be sent back to the phone. I changed that on purpose for this one case. The server now returns an account's own stored year to its holder, and only while the month is still missing, as a field the app reads called `knownBirthYear`.

With that in hand, the app shows the year as a fact you've already given and asks for the month alone. The wording changed too, so it now says plainly that you've already told the app the year you were born and it's asking for the month as well. There's no year field to get wrong, so the refusal simply can't be reached. I committed the fix at half past ten the same morning, about an hour and a quarter after the release that caused the problem.

## The awkward part was timing

That said, a server fix alone helped nobody who had already updated. The app half of the fix wasn't in the 1.90.0 bundle already built for the Play Store, and that older build had no idea `knownBirthYear` existed, so it would carry on showing both fields to anyone who opened it. I deployed the server change, checked that it worked, and flagged clearly that anyone on 1.90.0 could still hit the trap until the app fix shipped.

I'd planned to call that follow-up 1.90.1, but in the end it rode out in the next full release instead. Version 1.91.0 went to the Play Store on 4 November, the day after, and its release notes list "the month-only age question" alongside invites carried through the install and the official account. So the window in which a real person could be locked out was about a day, and it could only catch for people who'd answered the Status question in its single week and then updated to 1.90.0 before 1.91.0 arrived. That is a small group, but for anyone in it the lockout would have been total.

Looking back, both of my rules were good ones on their own. The birth year couldn't change, and the new question couldn't be skipped. It was only together, with a second question asking for something the first had already fixed, that they made a locked door with no handle. I found the door from the inside, with a test account that had once said 2000.
