Hook: I gave the app to ten new people, and afterwards eight of them couldn't tell me what it was, even after signing up and trying it. The product wasn't the problem, because I had simply never told them.

Before the September release, I shared the app with ten new people and watched what happened. Afterwards, eight of them couldn't say what it was, even though they had signed up and tested it themselves. That's a brutal result for something I'd spent the whole summer building, and it was entirely my fault.

When I went back through the first run, which is everything a person sees between opening the app for the first time and reaching their chats, the reason was obvious. It was nothing but mechanical account setup. You verified your email with a code, picked a username you could never change, built a social profile, accepted the terms and answered a question about diagnostics. At no point did anything tell you what the app was for. Worse, since the end of August the sign-in screen had been split into two tabs, Log in and Sign up, and it opened on Log in by default, as if everyone arriving already had an account.

## A feature list says nothing to a stranger

The diagnosis was uncomfortable. By then the app did a lot, with private chat, voice and video calls, a social feed, a personal cloud, a set of small built-in apps and an AI assistant, and I had been letting that list speak for itself. To a newcomer, though, an app that tries to be everything reads as nothing in particular, because breadth doesn't introduce itself. Each feature on its own sounded familiar, and none of them answered the question a new person is actually asking, which is why this app rather than the ones already on their phone.

So I picked one message and committed to it. The positioning, which is the one-sentence answer to what something is and who it's for, became social plus chat, with the tagline "Message privately, share your world". In plainer terms, think of Instagram and WhatsApp living in the same app, said in one line that a new person could repeat back to a friend.

## Three slides before the form

Then I built the thing that says it. Before the sign-in form, a fresh install now shows a welcome intro of three slides you swipe through, titled Message privately, Share your world and All in one place. The first is about chatting and calling the people who matter, and the second is about posting photos and reels and following your people in the same app as your chats. The third ties them together with your own cloud and a little help from AI.

At the end there are two ways out. Get started opens the form on Sign up, which finally meant a newcomer landed in the right place, and I already have an account opens it on Log in. The intro is shown once per install, gated on a seen-flag, which is just a small note the app saves on the phone once you've been through it. I chose to keep that note on the device rather than on your account, because it's about this phone having seen the intro, not about who you are. The flag is also set the moment anyone signs in, so an existing user who logs out and comes back never gets pitched to like a stranger. It went out in version 1.85.3, build 109, on 10 September, to the closed testers.

## The one screen I couldn't see

I have to be honest about how I checked it, because it's an awkward corner of building alone. I verified the intro on a device only in the narrow sense that it compiled, installed and launched without crashing. Actually seeing the intro needs a signed-out fresh install, and a fresh install would have wiped the preserved test account I rely on for everything else. So the one screen whose entire job is first impressions shipped without my ever seeing it on a phone. I weighed that and accepted it rather than burn the test account.

The words didn't stay exactly as I first wrote them, either. The first slide originally promised end-to-end encryption, meaning that only you and the person you're talking to can read your messages. In October I settled a rule that encryption is never sold in the interface, since it's a standard rather than a feature, so that line came out. The slide now talks about what you get instead of how it's built, saying nobody else is in the room and the AI stays off until you ask for it. In November the welcome was redrawn again, in the app's own colours with a horizon of first light, and with a Create account button on every slide instead of only the last. Today the slides also move on by themselves every six seconds until you touch them, and they stay still for anyone who has asked their phone to reduce motion.

## A line that carries further than one screen

The payoff was bigger than one screen. Choosing a single clear message, and teaching it before asking anyone to set up an account, gave the product a standing position and a voice. That line now drives the onboarding, the store listing and the way I describe the app anywhere else, and I briefed my own design critic with it so that every review starts from the same sentence.

Eight people out of ten hadn't needed a better feature. They needed the first screen to say what the second screen was for, and now, for most people opening it fresh, the first words on screen, before a single field asks them for anything, are Message privately.
