Hook: The exciting idea was an AI that drives the apps already on your phone. I looked into it properly, walked away, and four months later wrote the same refusal down a second time.

Early on, before there was a messenger at all, I had to decide what kind of product this was going to be, and there were really only two directions. I called them Model A and Model B, and the choice between them shaped everything that came after.

## The option that demos beautifully

Model B was the flashy one, an AI that controls your other apps by driving their screens on your behalf. You'd ask it to book something or reply to someone, and it would open the right app, read what was on the screen, tap the buttons and type into the boxes as if it were you. The way to do that on Android is through Accessibility services, a feature built so that apps can help people with disabilities by reading out what's on the screen and pressing things for them. Since an Accessibility service can see and touch almost anything, it's also the obvious back door for an AI that wants to operate other apps.

It demos beautifully. But I'm glad I checked before building anything on it, because the more I read, the clearer it was that it led nowhere. Google Play's policy prohibits using Accessibility for autonomous agent actions, meaning an app doing things on its own rather than helping a person who needs it. A newer Android release revokes that kind of access entirely, so even an app that got through review would eventually lose the ground it stood on. The major messaging platforms, which are exactly the apps people would want an assistant to work inside, ban AI agents outright in their terms of service.

Even setting the rules aside, the approach is fragile. Automation that works by reading the screen and pressing buttons fails somewhere between ten and fifteen percent of the time, because a button moves, a pop-up appears or a page loads half a second late. That might be fine for a demo, but it isn't acceptable for anything a person actually depends on, since one task in every seven to ten going wrong is the kind of failure people remember.

## Building it all myself instead

So I picked Model A, the slower and more durable option. The idea was to build first-party features, meaning ones I write and run myself inside my own app, and to reach any outside service only through the doors it officially offers. That meant official APIs, the doorways a service publishes for other programs to use. It also meant OAuth, the familiar "sign in with" screen where you grant an app limited access to an account, and MCP, a newer standard for connecting AI assistants to outside tools in a controlled way.

That decision cost me something, because first-party means a lot more to build and nobody else to blame when it breaks. It also meant I couldn't piggyback on a network of people who were already using some other app. What it bought was control, since nothing I ship can be switched off by someone else's policy change, no feature rests on a permission a platform might revoke next year, and nothing fails one time in ten because a screen moved.

You can see the decision in the very first commit in the repository, dated 16 July. The assistant there drives the mini-apps, the small apps I'd built inside the main one, through "typed agent tools behind a consent gate". In other words it has a fixed list of named actions it's allowed to take, every one of them inside my own app, and anything sensitive waits for you to say yes. The same commit added guardrails so that the assistant treats text from outside, such as a web page or an incoming message, as something to read rather than orders to follow. It also confirms who a message is going to before sending it.

## The same question, asked again in November

At the time, turning down Model B felt like turning down the fun option, and I assumed the question was settled. As it turned out, it came back.

On 13 November I put together a plan to let the AI use parts of the phone itself, things like the calendar, alarms and timers, the battery level, your contacts and a rough location. It's easy to see how that could have slid back towards Model B, but the plan went through Android's own front doors instead. Each capability has its own switch, which is off until you turn it on, and Android asks for its normal permission the first time. Anything that changes something on the phone, such as adding a calendar event, asks you first. When the AI needs another app, it hands over rather than taking control. It can open directions in your maps app, put a number ready to dial or draft a text in your own messaging app, and then the person presses call or send.

The plan also had a short list headed "Left out, and why". Reading text messages or the call log was out, because Google Play only allows that for the phone's default messaging or phone app, and so was reading other apps' notifications, because it would mean reading other people's private messages. The last line on that list was controlling other apps through Accessibility, which Play bans for anything that isn't an accessibility tool. Four months after I first walked away from Model B, I'd written the same refusal down again without needing to argue about it.

## A small bug in the asking

That said, building it the careful way didn't mean building it right the first time. The Phone app, as I called it, went in the same day with fourteen tools, and every one of them checked its switch, Android's permission and, for anything that opened another app, that the app was actually on screen. But a change that needed your approval asked for it before running its own checks. So if your calendar access was switched off and the AI tried to move an event, you'd be asked to approve something that was then quietly refused. It's a small thing, but it's exactly the kind of moment that teaches people to stop reading approval prompts.

The fix landed two minutes later by the commit clock, and it changed things so that a request only asks when it could actually happen, meaning the part is switched on, Android has granted permission and, for alarms, the app is on screen. It's a tiny fix, but it follows the original decision closely. Whatever the AI does on your phone, it does through doors you can see, it asks only when the answer matters, and the call button is still under your thumb.
