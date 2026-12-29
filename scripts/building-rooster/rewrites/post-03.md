Title: One AI tool orchestrator shared across mini-apps
Hook: One loop and one tool registry run Rooster's tasks, browser and layout tools. In December they moved into code shared with the iPhone app.

If every feature of an app wires up its own AI client, every bug fix and model change has to be repeated everywhere. In Rooster every feature goes through one piece of code, which I called the orchestrator.

## How the orchestrator loop works

The orchestrator is built on function calling. Alongside a user's message, the app hands the AI model a list of named tools such as "add a task" or "open this web page". Instead of returning plain text, the model can ask to run one of those tools. The app runs it, sends the result back and lets the model continue.

In the 16 July version, the loop allowed up to 12 rounds. After 12 steps it stepped in with "I stopped after several steps to avoid looping", so a confused model could not spin forever.

Streaming text alongside tool calls took extra care. Text arrives piece by piece, while a tool call arrives complete and must be sent back unchanged with its thought signature. A thought signature is a sealed token attached to the model's reasoning; if you drop or alter it, the model cannot continue. Gemini's own Google Search tool also had to run beside my custom tools without clashes.

Two rules from that first loop stayed in every later version. Sensitive tools pause to ask the user first, and a refusal sends "The user declined this action." back to the model. When a job requires a specific tool and the model tries to finish without it, the loop forces one extra round.

## Mini-apps in one registry

Three toolsets sat on top of that loop. The first was a tasks app with strict typed inputs, so the model had to name the exact task and field.

The second was an in-app browser built on Android's WebView, the component that renders web pages inside an app. Rooster kept the WebView alive in the background so pages did not vanish between steps. Its tools could open an address, search, read the page, list links, click by visible text, fill fields, submit forms, scroll and go back or forward.

The third was a tool called `present`. It let the model draw native layouts such as a comparison table, a card or a highlighted note instead of printing plain text.

Putting every tool in one registry let the AI chain across apps in a single reply with no extra wiring. On a real phone, "search for three focus tips and add each as a task" opened the browser, read real pages and wrote three tasks. Asking to "add a task to buy a coffee grinder, look up a budget one, and put it in the notes" created the task, researched a pick and saved it into that task's notes.

## Browser bugs and fixes

Keeping a live WebView inside the app slowed cold startup and caused layout traps. The WebView had to stay attached to the screen at full size, or the AI read an empty page and invented what it saw.

In October I built a test bench of synthetic pages with known answers. Its first run on 20 October found three bugs. Every button on the web defaults to "submit" even outside a form, so harmless clicks counted as approved submissions and answered "Are you sure?" prompts with yes. Scripted clicks on links that opened a new window were dropped by WebView before my handler saw them. Also, the outline I drew around a clicked item counted as a page change, so ignored clicks were never retried. Fixing all three made the whole browser test bench pass.

On 4 November I hit a crash in WebView's shared renderer process, which turns web pages into pixels for every WebView in the app. When a heavy page ran out of memory or Android reclaimed the renderer, my code did not handle the callback and Android killed the whole app. Now a dead page shows "This page was closed" with a Reload button, and the browser caps open tabs at 10 with at most 5 live pages.

## Reuse on the server and iPhone

When chat, calls and the social feed came later, they plugged into the same loop. On 12 November the server needed to replay streamed replies with signed tool requests. It used the client's approach: copy tool calls unchanged and leave out thinking and search steps.

As the tool list grew, the registry switched to loading each app's tools only when needed inside a fixed description budget. On 11 December I moved the loop itself into shared code for the iPhone port and raised the round limit from July's 12 to 80.
