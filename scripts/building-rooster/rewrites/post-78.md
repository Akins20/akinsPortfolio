Title: A 64 KB scam classifier that runs on the phone
Hook: The classifier catches 52 percent of the Nigerian scam texts I wrote for testing, with one false alarm in 5,062 normal messages. Rules catch the rest.

Rooster warns about messages that look like scams. The check runs on the phone and has two parts: rules, and a small trained classifier that fits in 64 KB.

## The scams

Until November Rooster had no scam detection. Typical messages in Nigeria ask for an OTP, the one-time code from your bank, for your BVN or NIN, the bank and national identity numbers, or for a PIN. Others are fake credit alerts, offers of free data or government grants, and links to copies of bank websites. Some demand money right after a contact's security key has changed, which can mean the account was stolen.

Many scams come from a friend's stolen account, so trusting all contacts would miss them. Friends also joke in Pidgin with slang and threats, which looks like spam to a simple model.

## The rules, 24 November

The rules are Kotlin code. They look for requests for codes, PINs, BVNs, NINs, passwords and card details, fake credit alerts, "paid you by mistake" refunds, and offers of free data, prizes, grants, loans and jobs. They also flag shortened links, lookalike addresses, and demands for money from strangers or from someone whose key has just changed. For a link preview, they check where the link leads.

Each rule gives a score. A stranger's message needs the lowest score for a warning, and a contact's needs more. Each "It's not a scam" raises the bar for that sender. Requests for a code or card details lead to a warning for any sender. Weak signals such as a shortened link count only for strangers.

## The classifier, 26 November

The classifier covers scams that no rule describes. It is a logistic regression: it adds up weights and turns the sum into a probability. The features are all runs of two, three and four characters in the message. "send" gives "se", "en", "nd", "sen" and so on. Each run is hashed to one of 65,536 slots, so unusual spellings and mixed languages still count. One byte per weight makes 64 KB.

I trained it with `scripts/learn/train_scam.py`. The data was the public UCI SMS Spam Collection, 97 Nigerian scam texts I wrote from 2026 advisories by the Central Bank of Nigeria, NCC-CSIRT and banks, and 235 normal Nigerian messages in English and Pidgin. No message from a user was used.

## Results

I split the data into five parts, trained on four and tested on the fifth, for each part in turn. There was one false alarm in 5,062 normal messages. It caught 81 percent of the English spam and 52 percent of the Nigerian scams. The threshold was set for fewer than one false alarm in 2,000 and none on the Nigerian chat messages.

52 percent is low. The rules already catch the scam types in that set, so the classifier only adds to them. Its warning has a score of 0.6. The bar for strangers is 0.5 and the one for contacts is higher, so on its own it warns only about strangers. A stricter model would flag Pidgin jokes, and people who see false warnings start to ignore all of them.

A test runs the same messages through the Python script and the Kotlin code. The results must agree to within 0.0001.

{{screenshot}}

## Updates and the warning

App releases come once a month, so I also ship the weights as a signed asset pack that the phone checks before use. Version 1 was published before lunch and reached a tester's phone the same day. Without the pack, the phone uses the model inside the app. Every new version must pass the same false alarm limit and return the expected scores for a fixed set of messages.

The warning is one line under the message, in the chat only. It does not hide, block or report anything, and the sender is not told. If you report the message, its text is included only if you tick a box that is unticked by default.
