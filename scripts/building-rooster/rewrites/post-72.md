Hook: The app had just passed 50 downloads, and I sat down to work out how to reach more people. The numbers told me to ask a different question first, because almost nobody who arrived was staying.

On 5 November I took a baseline, which is simply a careful snapshot of where things stand before you change anything, so that later you can tell whether a change helped. I expected it to tell me how to find more people. Instead it told me that I was losing nearly everyone I already had, and that any money spent on reach would have gone straight out through the same hole.

## Fifty accounts and one busy pair

On paper the picture looked healthy enough, since there were 50 accounts and 34 of them had joined in the previous 30 days. Then I looked at what those people were actually doing, and the picture fell apart. Only 2 of the 12 newest accounts were in any chat at all, which for a messaging app means the other ten had signed up, looked around an empty screen and found nobody to talk to. Worse, one pair of users had sent about 94 percent of all the messages on the service, so most of the activity I'd been quietly proud of was really two people having a long conversation.

The retention numbers were the ones that stopped me. Retention just means how many people keep coming back after their first visit, and of the 6 people who had joined two to four weeks earlier, none had opened the app in the last week. Zero out of six is a small sample, but it is still zero.

So buying traffic, whether through ads or paid installs, would have been like pouring water into a bucket with a hole in the bottom, because each new person would arrive, find an empty app and drain straight out again. The thing to fix first wasn't reach at all. It was activation, which is the moment a new person gets the thing the app is for, and for a chat app that thing is a conversation with someone you know.

## The moment someone becomes a user

That led me to pick a single north-star metric, the one number that tells you whether the product is working, so that every other decision can be judged against it. Mine was that every new person should land in a chat with at least two people they already know within 24 hours of joining. It is a strict test, and at the time almost nobody was passing it.

To be fair to myself, I'd already found and closed one obvious leak the day before. If you shared an invite link on WhatsApp, the preview showed your face and an Install button, but once your friend installed the app it opened on a generic welcome with no trace of you. Nothing carried the invite through the install. The fix relies on something called the install referrer, which is a small note the Play Store can pass to an app the first time it opens, saying which link sent the person there. On 4 November I made the share pages put the invite into that note, taught the app to read it once on first launch, and made the welcome screen say who had invited you, with their name and photo. Once the new person had finished signing up, the app opened straight into the inviter's chat and told the inviter that their friend had joined. That went out to the Play Store the same afternoon in version 1.91.0.

Even so, the baseline showed that one fixed path wasn't enough, because most new people weren't arriving through a friend's link in the first place. So on 5 November I built three more pieces. Sign-up now ends with a step called "Bring your people", which shows contacts who are already on the app and offers one-tap invites, and which is skipped if you arrived through someone's link, since you already have a person waiting. After you post a Status, the app's version of a short story that disappears, anyone with only a few chats is offered the invite row, but no more than once a week. And the Play Store's rating card now only appears after a good moment, such as a call that connected for a minute or more, never during sign-up and never more than once every four months.

## The listing that broke my own rule

Meanwhile the store listing had a problem of its own, and it was an embarrassing one, because it broke a rule I had set myself, which was never to sell the app on encryption. People don't install a chat app because the maths is good; they install it because their friends are on it. Yet the short description led with "Private messaging", the long one carried a whole paragraph about encryption, and neither mentioned Status, invites or the fact that you could share things in from WhatsApp. The title was using 7 of its 30 allowed characters. I rewrote all of it the same day so that it led with chat, Status and invites, and the new title used 29 characters.

App size mattered too, since the universal download was about 70 MB. Google estimates that every extra 6 MB costs roughly 1 percent of installs, and mobile data prices in Nigeria had gone up by 50 percent during 2025, so a big download is a real cost to the exact people I most wanted to reach.

I also wrote down the traps I wanted to stay out of. Pitching the app as a WhatsApp replacement was the first, since 2go, Ayoba, Koo and Hike all tried a version of that and none survived. Buying installs before retention levelled off was another, and BeReal and Clubhouse showed how fast a crowd can arrive and leave. Launching in every market at once, and paying per install instead of per person who actually stayed, rounded out the list.

## The order I put things in

That gave me an order of work, and I tried hard to stick to it. Activation came first, meaning the invites during onboarding, the invite prompts at good moments and the invite carried through the install. After that came filling one real community at a time, rather than scattering a few lonely users across many places, and then the free fixes to the store listing. Only after all of that would I try a small paid test, and even then I'd price it by the number of people still chatting after seven days rather than by downloads.

It also meant saying no to the tempting quick levers on purpose. I ruled out buying installs and running A/B tests, which compare two versions of a screen to see which does better, since at this level of traffic the results would have been noise. I also skipped campaigns built around privacy, which bring a spike of curious people who leave, and a pre-registration page.

Looking back, the parts that sat in the queue tell their own story. The "Bring your people" step and the rest of the 5 November work reached the Play Store on 17 November in version 1.92.0, twelve days after I wrote it. The listing didn't stay finished either, because on 1 December I rewrote it again to describe what the app is for, staying in touch with your people and your communities, rather than listing its features. Two days later I replaced the screenshots as well, since they predated the redesigned Status screens and showed an app people wouldn't find when they installed it.

The baseline is still the number I come back to, two of the twelve newest in any chat, and the job is still to make that second number bigger before I go looking for a bigger first one.
