Title: Loading an AI assistant's tools only when needed
Hook: Every request carried about 15,000 tokens of instructions and tool descriptions. The browser, Routines and Social now load when they are used.

On 6 November I added up how much text Rooster's Assistant sent to Gemini before a user typed a word. Models remember nothing between API calls, so every turn resends all instructions and tool schemas. That baseline had grown to roughly 15,000 tokens.

## Where the 15,000 tokens came from

Two blocks made up that weight. The system prompt, telling the model how to behave and use each app, had reached about 30,000 characters. Tool declarations, the schemas naming each action and its inputs, added about 29,000 characters more.

Chat tools alone took 11,700 characters. The browser took 7,200 plus 2,000 for its background mode. Routines and Tasks took about 2,800 each, on-screen controls took 1,800 and Social took about 1,000. The Documents app was heaviest of all because its document-block schema repeated across create, edit and restyle tools. Loading it added nearly 20,000 characters of declarations and almost 9,000 characters of guidance.

Sending unused tools on every turn wastes money and adds noise for the model. I changed the Assistant so heavy toolsets load only when needed.

## Deferred apps and a 48,000-character budget

I built this in two commits on 6 November. First, any app can be marked deferred so it costs one hint line until needed. The model can call `load_tools` to bring an app in, and once loaded its tools and guide travel on every remaining turn in that chat. If the model calls a deferred tool straight away, the app loads on the fly instead of failing.

Loaded apps share a 48,000-character budget for declarations and guides combined. When a newly loaded app pushes the total over 48,000, the app used longest ago is evicted.

About an hour later I deferred the browser, Routines and Social. I moved their prompt sections and worked examples verbatim into per-app guides. The always-on system prompt dropped from about 30,000 characters to 23,500, and roughly 13,000 characters of declarations stopped going out on every turn.

## Live voice calls

Live voice AI calls fix their tool list when the session connects and cannot load new tools mid-call. Instead, a live call pre-loads every deferred app under 16,000 characters at startup. The browser, Routines and Social all fit. Documents does not, which keeps the heaviest app off the live path where full context is billed again on every turn.

## The restart bug and the cache break

On 12 November a tester told me the Assistant was "not as good as it claims". Checking action logs without reading her messages uncovered a bug in my 6 November code, which had not yet reached users. The list of loaded apps lived only in phone memory, so after an app restart it vanished. The chat history still showed those tools loaded earlier and the prompt told the model not to reload them. The model was left reaching for tools that were not sent.

On 13 November I saved loaded apps per conversation and rebuilt the set from history after restarts. I told the model to load an app before calling it and added a line naming the loaded apps on every turn. That final line sat in the system prompt and changed whenever apps came or went, which broke Google's prompt cache. Two weeks later I moved it to the end of each request where changes do not break the cached prefix.
