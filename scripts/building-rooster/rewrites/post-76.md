Hook: Half an hour after a small change to the unread count, every chat in the app crashed the moment you opened it, while the list of chats worked perfectly. The culprit was a number inside the compiled app that I had never once thought to look at.

On 13 October, at 11:24 in the morning, I pushed a change that made notifications behave more like a proper messenger's. Among other things, tapping a notification now opened the chat at your first unread message, with a little divider saying how many messages you'd missed. The build had been checked on a device and the tests passed, so it went out, and within half an hour I knew that every single chat screen now closed the app the instant it opened.

## A green build that couldn't open a chat

The strange part was how selective the crash was. The list of conversations loaded perfectly, and you could scroll it, search it and tap around it, but the moment you opened any actual chat, the app vanished. My device check had only opened that list, never a conversation inside it, which is how a build I considered verified had gone out with the one screen people use most completely broken.

The error said `java.lang.VerifyError`, and it complained that a register "has type Undefined but expected Integer". That needs a little unpacking. Android apps are compiled into a format called dex, which the phone's runtime, known as ART, loads and runs. Inside dex, every function gets a set of numbered slots called registers, which are where it keeps its working values while it runs, a bit like the numbered pigeonholes on a sorting desk. Before ART runs any piece of code for the first time, it checks that code to make sure it's sane, and this check is the verifier. It had found code trying to read a pigeonhole that nothing had ever put anything into, so it refused to load the whole screen.

## Two hundred and fifty-nine pigeonholes

To see why, you need to know a little about how the screen was built. The app's interface is written in Compose, Google's toolkit for describing what should be on screen in Kotlin code. In Compose a screen is a function, called a composable, and the chat screen's composable, ChatView, had grown to about a thousand lines. The building blocks it's made of, such as columns, rows and boxes, are what's called inline functions, which means the compiler pastes their contents straight into whatever calls them. So all thousand lines compiled into one single enormous function.

On top of that, every piece of screen state, such as whether a dialog is open or a viewer is showing, was its own little variable declared with `remember`, and each one held on to a register for the whole length of that function. The unread divider added one more of those variables, and that pushed ChatView to 259 registers. That number matters because 256 is a boundary. Past it, D8, the tool in Android's build chain that turns compiled Kotlin into dex, has to shuffle the function's inputs into a different range of registers, and the version I was using, the one bundled with Android Gradle Plugin 8.11, got that shuffle wrong. It read one of the function's arguments from a register it had never filled.

Everything about that bytecode looked valid to the compiler, which is why the build succeeded and the unit tests, which never load that screen on a real Android runtime, all passed. Only ART's verifier, at the moment the screen's code was first loaded on a phone, could see the problem, and that's exactly why the crash waited until you opened a chat.

I found it by doing something I'd never needed to do before. I unzipped the app's package, pulled out its dex files and ran them through `dexdump`, a tool that prints what's inside a dex file, and under ChatView it showed 259 registers. The full disassembly, which is the compiled code printed back out as readable instructions, then pointed straight at the read of the register nobody had ever written to.

## Moving the clutter into one box

By 11:54, thirty minutes after the change that caused it, the fix was out. Rather than adding yet another loose variable, I gathered the screen's twenty dialog, viewer and bookkeeping flags into one class called `ChatUiState`, held by a single `remember`. The class is marked `@Stable`, which tells Compose it can trust the object to report its own changes, so the screen still redraws when a flag flips. Twenty pigeonholes became one, the register count fell from 259 to 235, and I left a comment on the class explaining why, so that any new flag would go in there too.

I did think about the obvious alternative, which was to break ChatView into smaller pieces properly, and I decided against it that day. Rewriting the most heavily used screen in the app in a hurry felt more dangerous than the bug, so I accepted that one enormous composable is fragile under D8 and would have to be watched by tooling rather than rebuilt.

That watching started the same afternoon. At 13:10 I added a script, `scripts/check-dex-registers.sh`, which unzips the built app, reads every method's register count and fails if any of the app's own methods reaches 245, which leaves a little headroom below the real limit. It became one of the steps every push has to pass. When it fails, it tells you what to do, which is to move state into a holder like ChatUiState or pull a chunk of interface out into its own composable.

## The guard that guarded nothing

That said, the guard had blind spots of its own. On 26 October I noticed that if `dexdump` printed nothing at all, the script read zero methods, found nothing over the limit and happily reported a pass. I changed it so that reading no methods counts as a failure, since a check that didn't run shouldn't look like a check that passed.

The same thing nearly happened again on 18 December, when a new version of Android's build tools arrived half installed. Its folder existed but `dexdump` wasn't in it yet, so the script now goes looking through every installed version for one that really has the tool. Every larger plan I've written since tells me to run the guard at the end of each phase and to keep new code in its own files, so that no single function quietly creeps back towards the line.

Looking back, the bigger fix was to my own process. The build that crashed had been checked on a device, but the check had opened the list and stopped there. Now anything I call verified on a device has to open the actual screen that changed, which in this case meant opening a real chat rather than only the list of chats that leads to it.
