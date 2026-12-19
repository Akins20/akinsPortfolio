Hook: On a bad connection, one of my Workspace screens printed a raw error that included the name of my server. It wasn't the first time an error had leaked onto a screen, and fixing it properly meant deciding that no technical text reaches anyone, including me.

On 16 November I was on a poor connection and opened My work, the screen in Workspace that lists your tasks and requests. Instead of a list, it showed an error message straight from the phone's networking code, the kind that says it was unable to resolve a host and then names the host in quotation marks. That host was the address of my backend, the server the app talks to, printed in plain sight for anyone holding the phone.

I wrote my verdict down the same day, and it was firm. Showing a network error to a person is bad, and showing the endpoint, meaning the server's address, is unacceptable, even when the network really is broken and the error is technically true.

## A hole I had already patched once

The embarrassing part is that I'd seen this exact message a month earlier. On 15 October the Account page had shown the same "Unable to resolve host" text in red under the email address after a spell offline, and kept showing it after the connection came back. I fixed that page properly, giving it a plain status line that says Up to date, Syncing, Waiting for network or Couldn't sync, but I fixed only that page.

When I went looking in November, the picture was worse than one screen. The messenger had been quietly screening its errors for months with a private filter of its own, while every other part of the app was on its own. Workspace had a function that turned known error codes into friendly words, and anything it didn't recognise it printed exactly as it came, which is how the server's name got through.

The same hole was open on the sign-in screens in a second shape. If you join a café or hotel Wi-Fi network, you often hit a captive portal first, the page that asks you to accept terms before you get real internet access. While that page is in the way, the app's requests get a web page back instead of the data it expected. The app then failed to read it, and the error that came out carried the name of a Java class, a piece of the app's internal code, onto the screen where you type your password.

## One gate, and it assumes guilt

So I stopped trusting individual screens to get this right. Every message about a failure now passes through one gate, a file called ErrorWords, and it's the single place that decides what a failure is allowed to say.

It works in a simple order. If a request never reached a server at all, the person sees one plain sentence saying there's no connection and to try again when they're back online. If the text looks like a bare code, a class name, a web address, a chunk of JSON, which is the structured text servers send to apps, or a web page, it gets replaced with that screen's own fallback sentence. Only a sentence written for people is allowed through as it is.

That makes it an allowlist rather than a blocklist. A blocklist tries to name everything bad and lets the rest pass, while an allowlist treats all text as guilty until it proves it's a real sentence, and only the second kind holds up against error messages I've never seen. On top of that, the snackbar, the small message bar that slides up from the bottom of the screen, runs the same gate as a final check, so a screen that forgets to use it still can't leak anything.

One small bug nearly undid the network check. To spot a connection failure, the gate looks for hints in the error text, and one of those hints is "ssl", the name of the security layer that encrypts traffic. A naive search for those three letters also matches the middle of a name like Russell, and because the message bar now shows lines containing people's names, a perfectly ordinary message about Russell could have been treated as a lost connection. So every hint is matched as a whole phrase, never as a fragment of a word.

Rooster AI gets its own version of the gate, because when one of its tools fails, the model needs the error codes to decide what to do next. That path keeps the codes but still turns raw network text into a plain "no connection", since the model tends to repeat whatever it reads straight back to the person. To check all of it, I turned the network off on the emulator, and the Requests screen said there was no connection and nothing else.

## Even the developer doesn't get the raw text

Two weeks later the rule widened in a way I hadn't expected at first. I run debug builds on my own phone, which are the versions with extra developer tools switched on, and anything shown only in a debug build had always felt private to me. On 1 December it dawned on me that this was wrong, because I'm a real person using the app, so any screen a debug build shows is a screen a real person sees.

So I removed the debug-only sheet that listed queued diagnostics, along with the code that fed it, and Help now shows the version number the way people know it. The internal build number survives only inside the draft of a support email, where someone has chosen to send it to me. There's no longer any channel inside the app where technical data is considered fine.

That cost me something. As the developer I lost raw error details on my own device, which are genuinely handy when hunting a bug, and I decided the guarantee was worth more than my convenience. Before I merge any branch now, I search it for an error's raw message being passed to the screen, which is one quick search and catches the mistake before it ships. The server's real address, as you'll have noticed, doesn't appear anywhere in this post either.
