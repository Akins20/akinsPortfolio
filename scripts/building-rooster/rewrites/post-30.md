Hook: Before anyone typed a word, every request the Assistant made was already carrying about 15,000 tokens of instructions and tool descriptions. Most of those tools sat unused on any given turn, so I taught it to pick them up only when it needed them.

On 6 November I added it all up. The Assistant is the AI helper inside the app, the one that can read your chats, browse the web for you, run routines and manage your tasks. Every time it asks the model for its next move, it sends the whole picture again from scratch. That's simply how these models work, since they remember nothing between calls, so whatever the model needs to know has to travel with every single request.

## What travelled with every request

There were two big pieces. The first was the system prompt, the standing instructions that tell the model who it is, how to behave and how to use each part of the app, and it had grown to about 30,000 characters. The second was the tool declarations. A tool is an action the model can ask the app to perform, like sending a message or opening a web page. Each one comes with a declaration, which is a formal description of its name, what it does and exactly which details it needs, written in a fixed format the model can read. Those added another 29,000 characters or so.

The breakdown showed where the weight was. The Chat tools alone took 11,700 characters, the browser 7,200 plus another 2,000 for its background version, Routines and Tasks about 2,800 each, the on-screen controls 1,800 and Social about 1,000. Together that came to roughly 15,000 tokens, a token being the chunk of about four characters that models count and charge by, and all of it went out before the person had said anything. The Documents app was the heaviest of the lot, because the description of a document's building blocks was repeated across its create, edit and restyle tools, so loading it added nearly 20,000 characters of declarations and almost 9,000 more of guidance.

The cost of that isn't only money, although it's mostly money. A huge prompt also gives the model more to wade through on every turn, which doesn't help the quality of its answers when most of what it's reading has nothing to do with the question. So I set myself a simple rule. Tools load only when they're needed, and once loaded they stay until the room set aside for them is full.

## Load on demand, put away the oldest

I built it in two steps that same afternoon. The first was the mechanism. Any app can now be marked as deferred, which means that until it's needed it costs a single line telling the model when it might want it. The model has a `load_tools` tool for pulling an app in, and once an app is loaded, its tools and guide travel with every request for the rest of that conversation. If the model tries to use a deferred tool directly, the app loads on the way rather than failing.

Since loaded apps pile up over a long conversation, I gave them a budget of 48,000 characters, counting declarations and guides together. When a newly loaded app pushes the total over, the one used longest ago is put away, the same way you'd clear the oldest papers off a desk to make room for a new pile.

The second step, about an hour later, decided what to defer. I chose the browser, Routines and Social, and moved their sections of the prompt and their worked examples word for word into separate guides that only arrive with their tools. That took the always-on prompt from about 30,000 characters down to 23,500, and roughly 13,000 characters of declarations stopped going out with every request.

## The calls that can't wait to load

Live AI calls, where you talk to the AI by voice, had to be handled differently. A live call fixes its list of tools at the moment it connects and can't add new ones halfway through, so loading on demand doesn't work there at all. Instead, a live call brings deferred apps along from the start, but only those under 16,000 characters each. The browser, Routines and Social all fit, while Documents doesn't, and that was deliberate, because on the live path the whole context is billed again on every turn and Documents is the single most expensive app to carry.

## The bug I wrote down a week later

The scheme had a flaw I didn't see for a week. On 12 November a tester told me the Assistant was "not as good as it claims". I went through how it had been behaving, using only the records of what it did and nothing she wrote, and made a list of everything getting in its way. One item on that list was my own work from the 6th, which luckily hadn't reached anyone yet. The record of which apps were loaded lived only in the phone's memory, so after the app restarted, that record was gone. The conversation history still showed the tools being loaded earlier, the prompt told the model not to load them again, and yet they weren't actually being sent. The model was left reaching for tools that weren't there, with instructions telling it not to fetch them.

The fix landed the next day, 13 November. The loaded apps are now saved for each conversation and rebuilt from the history after a restart, and the routing lines tell the model to load an app first before trying to use it. I also had the loaded apps named on every turn, so the model always knew what it had in hand.

That last part came back to bite me. Naming the loaded apps meant writing a line into the system prompt that changed whenever an app came or went. A line that changes at the top of a request stops Google from reusing the rest of it from its cache, which is the cheap path. Two weeks later I found that line among the reasons the Assistant's requests were being billed at full price, and I moved it to the end of the request, where a change costs almost nothing.

Even so, the shape held. The Assistant now starts every conversation with a small core of always-on tools and a list of one-line hints, and the heavy sets, the browser, Routines, Social and Documents, get paged in when someone actually asks for them.
