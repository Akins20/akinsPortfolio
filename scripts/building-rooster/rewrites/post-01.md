Hook: It started as a small Android chatbot that talked to Google's Gemini, and five months later it was a messaging app on Google Play in seven markets. This first post is the map of how one became the other.

Rooster is a messaging app for Android, the kind you'd use to chat with friends, call your family or keep up with a group. I built it on my own between July and December 2026, with an AI coding assistant as the only other pair of hands. This series is about how that happened, decision by decision, including the problems I caused myself and the fixes that took longer than they should have. Every post stands on its own, so you can read them in any order, but this one is the map, and it's written for anyone, whether or not you've ever written a line of code.

## A chatbot that kept growing

It began as something much smaller than a messenger. The first version was a chatbot for Android phones, a single screen where you typed a question and got an answer from Gemini, which is Google's AI model. My app reached it over the internet through an API, which is simply a doorway one program uses to ask another for something. I built it as a native app, meaning it was made specifically for Android with Google's own tools rather than as a website squeezed into an app. It also streamed its answers, so the words appeared as the model produced them instead of arriving all at once after a pause. It could search Google before answering, it formatted its replies neatly, and it remembered the conversation when you closed it and came back, so it was a clean, small thing.

That chatbot never really went away, and you can still see its fingerprints. The code is organised under an internal label, a bit like the name written on the spine of a folder, and five months later that label still reads `geminichat`.

## What the history actually shows

To follow the rest of the story you need one more idea. Developers keep their code in a repository, a folder that remembers every change ever made to it, and each saved change is called a commit, a snapshot with a short note explaining what changed and why. When I went back through those notes to write this series, I found that the history doesn't start with the chatbot at all. It opens on 16 July with one large first commit that is already a good deal more than that.

By then the chatbot had grown into a small platform. The assistant sat alongside a set of mini-apps, which were small, focused apps living inside the main one. There was a Tasks app, a web browser the AI could read and click through, a research agent called Scout, a scheduling app called Cadence and a basic chat messenger. The assistant could work across all of them through what the commit calls "typed agent tools behind a consent gate". In plain terms that means a fixed list of actions it was allowed to take, with anything sensitive needing your approval first.

Later that same day I added group workspaces with channels, along with the first pieces of voice and video calling. By the next day I'd made the decision that turned the whole thing around, which was to make chat the home screen and move the assistant into the launcher as just another app.

## The shape of five months

From there the app grew in layers, and each layer leaned on the one before it.

{{diagram}}

The arc went from chatbot to a platform of mini-apps, then to a research agent, then a messenger, then calls, then a public social feed and finally an organisation layer for teams. One-to-one chats became end-to-end encrypted on 3 August. That means a message is locked on your phone and can only be opened on the phone of the person you sent it to, so not even my server can read it. Ten days later I built the backend for the social side, the part of the system that runs on my server rather than on your phone, and the feed itself appeared in the app the following day. In mid-August I removed the app's own updater and committed to shipping only through the Play Store, and by late October the app was on Google Play for everyone. The server side of a proper organisation layer, with teams, managers and announcements, went live behind a switch at the end of October, and the assistant joined voice calls in early November.

What made that pace possible was reuse rather than speed. The orchestrator is the piece of code that lets the AI pick a tool, run it, read the result and decide what to do next, and it first powered the chatbot's tools. It then became the engine behind Scout, which became the assistant inside chat, which in turn became the assistant inside a call. Sync went the same way. That's the machinery that keeps your data the same on your phone and on the server, and the code that first carried Scout's research reports went on to carry scheduled digests, then your settings, then social data.

## Things that didn't survive

To be fair to the story, not everything made it. Scout, the research agent that drove a real browser and came back with a cited report, was retired on 20 October, because by then the assistant was doing the same deep research with sources right inside a chat. On the same day Cadence was folded into Tasks as a tab called Routines, since two separate apps for "things I need to do" and "things that run for me" had become impossible to tell apart. Even so, the parts they were built on stayed, and that pattern of building something small, keeping its bones and letting the product move on is what most of this series is really about.

By December the app had a privacy and incident plan written for the seven markets it launched in, and I'd started planning a version for the iPhone. The posts that follow go through all of it, from the first architecture decisions to the calls, the encryption, the AI features and the bugs that fooled me for weeks.

Meanwhile, on the spine of the folder that holds all of it, the label still says `geminichat`.
