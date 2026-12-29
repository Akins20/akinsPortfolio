Title: From a Gemini chatbot to an Android messenger
Hook: Rooster started as a native Android Gemini chatbot in July 2026 and shipped on Google Play across seven markets by late October.

Rooster is an Android messaging app for friends, family calls and group chats. I built it on my own between July and December 2026 with an AI coding assistant. Each post in this series stands on its own. This first one is the map from the early chatbot to the Play Store release.

## The chatbot phase

The first build was a single-screen native Android app written with Google's own Android tools. You typed a question, and the app sent it over an API to Gemini, Google's AI model. An API is a web doorway one program uses to call another. Answers streamed onto the screen word by word as the model produced them. The app could search Google before answering, format its replies and remember the conversation after a restart.

Even after the product changed shape, I kept the original root package name. Five months later, the internal folder label in the code is still `geminichat`.

## What the git history starts with

Developers track code in a repository using commits, which are saved snapshots with short notes about what changed. The repository opens on 16 July with one large first commit that was already past the single-screen chatbot.

By 16 July the assistant sat beside five mini-apps inside the same Android app. There was Tasks, a web browser the AI could read and click, a research agent called Scout, a scheduler called Cadence and a basic chat messenger. The assistant worked across all of them through "typed agent tools behind a consent gate". That meant a fixed list of named actions, where anything sensitive paused to ask the user first.

Later on 16 July I added group workspaces with channels and the first pieces of voice and video calls. The next day, 17 July, I made chat the home screen and moved the assistant into the launcher as another app.

## Five months in layers

{{diagram}}

The product grew in layers from that July base. It went from a chatbot to a mini-app platform, then to a research agent, a messenger, calls, a public social feed and an organisation layer for teams.

On 3 August, one-to-one chats became end-to-end encrypted. A message is locked on the sender's phone and opened only on the recipient's phone, so my server cannot read it. Ten days later, on 13 August, I built the backend for the public social side, and the feed appeared in the app on 14 August. In mid-August I removed the app's own updater and switched to shipping only through Google Play.

By late October Rooster was live on Google Play for everyone. At the end of October the server side of the organisation layer went live behind a switch, with teams, managers and announcements. In early November the assistant joined voice calls.

Most of that speed came from reusing two core systems. The orchestrator is the loop that lets the AI pick a tool, run it, read the result and decide the next step. It started on the chatbot's tools, then drove Scout, then moved into chat and into voice calls. The sync code keeps data matching between the phone and the server. It first carried Scout's research reports and later carried scheduled digests, settings and social data.

## What was retired

Not every mini-app made it to release. On 20 October I retired Scout, because the main assistant could already run deep research with sources inside chat. On the same day I folded Cadence into Tasks as a tab called Routines, because keeping "things I need to do" and "things that run for me" in two apps confused people. The sync code, the scheduler and the browser tools built for both apps stayed in production.

By December I had written a privacy and incident plan for the seven launch markets and started planning an iPhone version.
