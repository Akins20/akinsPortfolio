Title: Why Rooster avoids Android Accessibility automation
Hook: I rejected Android Accessibility automation for Rooster in July and again in November. I built my own tools and used official APIs instead.

Before Rooster had any messaging features, there were two ways to build an AI assistant for Android. I called them Model A and Model B. The choice between them set the boundaries for every tool I built after that.

## Why I turned down Model B

Model B was an AI that operates third-party apps on your phone. It would open another app, read the screen, tap buttons and type into boxes for you. On Android, apps do this through Accessibility services, a system feature built for assistive tools that read screens aloud and press controls for people with disabilities.

Google Play does not allow Accessibility services for an AI that acts by itself, and a newer Android release removes that access anyway. The large messaging platforms also ban AI agents in their terms of service. Apart from the rules, reading a screen and pressing buttons fails 10 to 15 percent of the time, because a button moves, a pop-up appears or a page loads late. I did not want an assistant that fails that often.

## Choosing Model A

Model A meant building first-party features inside my own app and reaching outside services only through supported doors. That meant official APIs, OAuth for scoped account sign-in, and MCP, a newer standard for connecting AI assistants to outside tools.

That choice meant far more work upfront, and I could not ride on another app's existing network of users. In exchange, no feature depends on a permission Android or Google Play can revoke, and nothing breaks when someone else moves a button.

The first commit on 16 July already follows Model A. The assistant drives Rooster's internal mini-apps through "typed agent tools behind a consent gate", a fixed list of named actions where sensitive ones wait for approval. That commit also added guardrails so that the assistant does not follow instructions it finds in web pages or incoming messages. Before a message is sent, the app checks who it is going to.

## Phone tools in November

Four months later, on 13 November, I designed phone integrations for calendar, alarms and timers, battery level, contacts and rough location. Each capability uses Android's normal permissions behind its own switch, which starts off.

Anything that changes data on the phone, such as adding a calendar event, asks the user first. When another app is needed, Rooster hands over control. It opens directions in the maps app, puts a number ready in the dialer, or drafts a text in the user's messaging app so the person presses call or send.

The 13 November plan had a section called "Left out, and why". Text messages and call logs are on that list, because Google Play restricts both to the default messaging or phone app. So are other apps' notifications, which hold private messages, and controlling other apps through Accessibility services.

## Fixing the approval order

The Phone app went in on 13 November with 14 tools. Every tool checked its own switch, the Android permission and, for actions that open another app, whether Rooster was on screen.

In the first commit, actions that needed approval asked the user before running those checks. If calendar access was switched off and the AI tried to move an event, the app asked you to approve it and then refused to run it. People who see that a few times stop reading the question.

Two minutes later in the commit history, I moved the checks ahead of the prompt. Rooster now asks for approval only when the switch is on, Android has granted permission and, for alarms, the app is on screen.
