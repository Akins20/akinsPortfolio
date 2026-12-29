Title: Launching in seven countries and why Rooster is 18+
Hook: Google's Gemini terms bar apps likely to be used by people under 18. That set the minimum age for the app in every market.

On 2 November I chose the countries for Rooster on the Play Store: Nigeria, Ghana, Kenya, South Africa, Canada and the UK. The United States followed the next day. I left out the European Economic Area, which includes Ireland. The EU would have required a legal representative under Article 27 of its data protection law, and work for the AI Act and the Digital Services Act.

## Why 18

The Gemini API Additional Terms, in effect since 23 March 2026, do not allow the API in an application likely to be used by people under 18. The word is application. Switching the AI off for teenagers would not be enough, because they would still be using the same app.

In the four African countries, people under 18 also count as children whose data needs a parent's consent.

## The age check

It went live on 3 November in version 1.90.0. Sign-up asks for birth month and year, and the server decides. The form does not say what the minimum age is, and anyone under 18 is refused before anything is stored. I tested it on the live server, which answered `too_young` and kept nothing.

An 18+ rule shrinks the audience and adds a step to sign-up. Existing accounts were asked once, which also locked some people out that same morning. If the answer is under 18, the server keeps only the time of the answer, refuses later answers, and deletes the account after 30 days.

The app also uses Google Play's Age Signals API, version 0.0.4, where local law requires it. Texas did at that time, and other US states follow in 2027. That version does not say if an age was verified, so I treat every age range that ends below 18 as a minor.

## The privacy policy and the code

I wrote the privacy policy for each country with its own regulator and deadlines. Kenya sets deadlines of 7, 14 and 30 days, and Ghana sets 40 and 21. The website got pages for account deletion and child safety. Diagnostics became opt-in everywhere, because Nigeria's regulator expects that and Quebec requires privacy by default.

Then I compared the policy with the server and found places where the code did less than the text promised.

Deleting an account cleared the person's messages, but left behind the edit history, scheduled messages, poll votes and published encryption keys. Reports and the moderation log had no time limit. An old part of the assistant wrote some users' IP addresses to the server log once an hour.

A free Gemini key had been in use as a backup since 23 October. Google does not allow free keys in apps offered to people in the UK, and it may use what is sent on them to improve its products. I removed the key on 2 November. When the paid key has no credit left, the AI stops.

The other gaps were closed on the morning the policy went live. The server and the website had different copies of the terms, and there is now one.

## Open legal work

Some legal work is still open: registrations with regulators, a representative in the UK, a postal address, and data processing agreements with the services Rooster uses.
