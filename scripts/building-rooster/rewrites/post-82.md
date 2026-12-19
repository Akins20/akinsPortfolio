Hook: I built a kindness prompt and deleted it twenty-five minutes later, and two days after that I struck an explicit-image blur off the plan before it was ever built. The code was the easy part; deciding what the app had no business doing took longer.

On the morning of 24 November I had a freshly rewritten plan in front of me for a set of small features that would run entirely on the phone, without sending anything to a server. I said yes to the first wave of it. One of the answers I gave that morning was that a "kindness prompt" should be switched on by default for everyone. By lunchtime the prompt had been built, shipped to the main branch and ripped out again, and the plan now carried a note telling anyone who read it never to bring it back.

## The prompt that lasted twenty-five minutes

The idea had come with good research behind it. Comments, captions and replies to someone's Status had started reaching strangers, not only friends, and a field experiment on Twitter had found that asking people to reconsider an offensive reply before posting cut those posts by about six percent. So the prompt was simple enough. Before your own comment or caption went up, a set of rules on the phone checked whether it read as a threat, a slur, sexual harassment or a strong direct insult. If it did, a single line asked "This may come across as hurtful. Post anyway?"

On paper it was careful. It only ever looked at your own words, never at anyone's chat messages, and it asked at most once per draft. The Edit and Post anyway buttons carried equal weight, and nothing about it was sent, logged or counted. Even the plan admitted the hard part. Banter in Pidgin, the English-based creole spoken right across Nigeria, is full of things that look like insults to a machine and are nothing of the sort between friends.

That commit landed at 11:31, and at 11:56 I removed it. The reason I wrote into the plan was blunt, because the people I'm building for swear, curse and say "I will kill you" as a joke. They tell each other "I hate you", they talk naughty, and some of them use hard slurs with each other every day, and to my mind none of that is the app's business. A filter on people's own words reads as nannying, however gently it's worded, and it would push people away from a messenger that's supposed to feel like theirs.

To be fair to the idea, a narrower version was put to me as well, one that would only catch hard slurs and sexual harassment on public comments, and I said no to that too. Once I'd accepted the principle, there wasn't a smaller version of it that still felt right. The removal took out the rules, the prompt itself, its switch and its tests, and left reporting and blocking exactly as they were, since those are things a person chooses to do rather than things the app does to them.

## A blur that never got built

Two days later the same question came up again, from a different direction. Further down the plan sat an explicit-image blur, which would have hidden likely explicit photos from people you don't know until you tapped them. It was marked as a later job, waiting on an evaluation, and I had already said that morning that it could be on by default once that evaluation passed.

I want to be honest about this one, because I've sometimes described it as a feature I built and deleted, and that isn't quite what happened. On 26 November I dropped it before a line of the actual feature existed, and the commit only removed its placeholder entry from the list of planned models. The note I left in the plan was one sentence, saying that nothing on the phone judges what people send each other, words or pictures.

There was a technical reason sitting behind the values one, too. A classifier is a small program trained to sort things into buckets, in this case "explicit" and "fine". An independent audit published in 2024 at FAccT, a research conference on fairness in computing, had found that the popular ones misfire unevenly depending on skin tone, gender and age. For an app whose first market is Nigeria, that alone made me wary of letting one decide which photos to cover up.

## Taking the words off the screen

That same afternoon I made a related call that wasn't about features at all, but about how I talk about them. I banned any mention of machine learning from the visible copy, which meant no "model", "trained", "learns" or "on-device intelligence" anywhere in the app or on the marketing site. The settings page that had been called "Learned on this phone" became "Helpful features", and its reset button now reads "Clear what these features keep". The tips, the Smart downloads note and the Feed interests picker were all rewritten to say what they do for you instead of how they work.

There were deliberate exceptions. Rooster AI stays as a product name and the names inside the code stay as they are. The legal and privacy-policy pages that disclose third-party AI are handled with care rather than scrubbed on autopilot, because hiding those would be dishonest in a different way. The plan's guardrails had already ruled out the tricks that keep people scrolling, such as likes held back to land at a hooky moment, streaks, and notifications timed for when you've gone quiet. Guilt nudges like "Ada is waiting for your reply" and upsells timed by a model were banned too, so the copy change was really the same principle applied to words.

## The one exception I kept

None of this means the app leaves people unprotected, and the one place I do want it to step in is scams. The scam warnings built on the same morning as the kindness prompt are still there, because being cheated out of money is a different thing from being sworn at by a friend. They advise rather than act, though, since a warning never hides a message, blocks anyone or reports them, and the sender is never told.

So the line I've drawn is that the app protects people from being cheated, never polices their language, never judges their pictures, and describes features by what they do for the person. When a new idea involves judging words or images, I now write it down in one line and decide on it deliberately before anyone builds it, which is the step I skipped with the kindness prompt.

The cost of that is real and I'd rather say so plainly. Working code was thrown away the same day it was written, and the app goes without the moderation features that plenty of competitors advertise. That isn't because I couldn't build them, since one of them existed for twenty-five minutes, and its entry in the plan now ends with the words "do not bring back a prompt or a filter on people's own words."
