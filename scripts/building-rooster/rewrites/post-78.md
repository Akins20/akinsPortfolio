Hook: The scam detector I shipped in November is 64 KB of numbers, and on its own it catches only 52 percent of the Nigerian scam messages I tested it on. I shipped it anyway, and the reason is a different number entirely.

The number I care about most is one false alarm in 5,062 ordinary messages. The 52 percent sounds worse, and in a sense it is, but in a chat app the two kinds of mistake don't cost the same. A warning that fires on a friend's joke teaches people to ignore warnings, and once they've learned that, the warning is worthless on the day it's right.

## The scams people here actually get

Before November the app had no scam detection anywhere, which by then had become the biggest safety gap it had. The scams my users face have a particular shape. There are messages asking for an OTP, the one-time code your bank texts you, or for your BVN and NIN, the bank and national identity numbers every Nigerian has, or for a PIN. There are fake credit alerts claiming money has landed in your account, "free data" and government grant bait, and links to sites dressed up to look like a bank's. Then there are sudden demands for money in a hurry right after someone's security key has changed, which can mean their account has been taken over.

That last one shaped the design more than anything. The most common local scam arrives from a friend whose account was stolen, so a detector that trusts everyone you know would miss exactly the messages that do the most damage. On the other hand, Pidgin banter between friends, full of slang, odd spellings and playful threats, looks a lot like spam to a naive model, so a detector that's suspicious of everyone would never stop talking.

## Rules first, on 24 November

So I started with rules, plain Kotlin code that looks for known shapes, and they went in on 24 November. They catch requests for codes, PINs, BVNs, NINs, passwords and card details, as well as fake credit alerts, "paid you by mistake" refund tricks and bait about free data, prizes, grants, loans and jobs. They also flag shortened links and lookalike addresses, including where a link preview actually lands rather than what it claims, and money demands from strangers or from anyone whose key has just changed.

Each rule gives a score, and whether you see a warning depends on who sent the message. A stranger is held to the lowest bar, while someone you've saved or written to is held a little higher, and every time you tap "It's not a scam" for a sender their bar goes up again. The strongest rules, such as a request for a code or card details, clear the bar for anyone, friend or not, precisely because of those stolen accounts. Weaker signals, like a shortened link or a rushed request for money, only ever speak up about strangers.

## A small classifier, on 26 November

Rules only catch what you've thought of, though, so two days later I added a backstop for scams worded in ways no rule names. It's a logistic regression, which is about the simplest kind of trained model there is. It turns a message into a long list of features, adds up a weight for each one and squashes the total into a probability between zero and one. The features here are character n-grams, meaning every run of two, three and four characters in the message, so "send" gives "se", "en", "nd", "sen" and so on. Each run is hashed, which means it's turned into a number that picks one of 65,536 slots, and that way odd spellings and mixed languages still land somewhere useful.

The weights are stored as int8, one byte each, which is how the whole thing fits in 64 KB inside the app. I trained it off the phone, using a script in the repository, `scripts/learn/train_scam.py`. The training data was the UCI SMS Spam Collection, a public set of English text messages labelled as spam or not, plus 97 Nigerian scam shapes I wrote by hand from 2026 advisories by the Central Bank of Nigeria, NCC-CSIRT and the banks themselves. Alongside those went 235 ordinary Nigerian lines in English and Pidgin, there purely to teach it what harmless chat looks like. No user's message has ever gone into it.

To measure it honestly I used five-fold holdout, which means splitting the data into five parts, training on four and testing on the one it hasn't seen, then rotating until every part has been the test. Across those folds it raised one false alarm in 5,062 ordinary messages, caught 81 percent of English spam and caught 52 percent of the Nigerian scam shapes. The threshold, the score at which it speaks up, was chosen on those held-out results so that ordinary messages warn less than once in 2,000 and never on the Nigerian chat set.

## Why 52 percent was good enough

The 52 percent needs context. The Nigerian shapes are exactly what the rules already catch directly, so the classifier only has to add coverage on top of them rather than carry the job alone. Its own warning carries a score of 0.6, which clears a stranger's bar of 0.5 but not the higher bar for people you know, so on its word alone it only ever warns about strangers. A version tuned to catch more would also start firing on Pidgin, and false warnings on ordinary chat are the worse failure here.

There's also a parity test, which runs the same messages through the Kotlin code on the phone and the Python script that trained it and checks that the two agree to within 0.0001. Without it, a tiny difference in how the two count characters could quietly turn a good model into a bad one.

{{screenshot}}

Since releases only go out once a month, I didn't want a new scam wave to wait weeks for an answer. So the same day I made the weights a signed "model" asset pack, a download the phone verifies before trusting, and published version 1 before lunch. A tester's phone fetched and installed it that same day, and every other phone keeps the model built into the app until a verified pack arrives.

The warning itself is deliberately modest. It sits as a line under the message, in the chat only and never on notifications, and it never hides, blocks or reports anything, or tells the sender. If you tap it you can report the message, and the message text only goes with the report if you tick the box, which starts unticked every single time. I gate every new set of weights on the same false-alarm bar, with golden test vectors, fixed inputs and expected scores that the phone has to reproduce exactly before it will use the pack.
