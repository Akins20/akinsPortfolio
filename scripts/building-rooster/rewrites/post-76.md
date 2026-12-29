Title: A VerifyError from too many registers in one composable
Hook: One more state variable pushed Rooster's chat screen to 259 registers and D8 produced broken code. A script now fails the build at 245.

On 13 October at 11:24 I pushed a change to notifications. Tapping one now opened the chat at the first unread message, with a line showing how many you had missed. Within half an hour I noticed that the chat list still worked, while opening any chat closed the app.

The tests had passed and I had checked the build on a device, though I had only opened the chat list.

## The error

It was a `java.lang.VerifyError`: a register "has type Undefined but expected Integer".

Android apps are compiled to a format called dex. Each function in it has numbered slots, called registers, for its values. Before Android's runtime, ART, runs a piece of code for the first time, it checks it. Here the code read a register that had never been filled, so ART refused to load the screen.

## 259 registers

The chat screen is one composable, a function that draws a part of the screen. It is called ChatView, and it had grown to about a thousand lines. Columns, rows and boxes in Compose are inline functions, so the compiler copies their content into the caller. The result was one very large function.

Each state variable declared with `remember` holds a register for the length of the function. The new unread line added one, and ChatView reached 259.

Above 256, D8, the tool that produces dex, has to move the function's arguments to other registers. The version in Android Gradle Plugin 8.11 did this wrong and read an argument from an empty register. The compiler accepted it, and the unit tests never load that screen on a phone.

I found it by unzipping the app and running `dexdump` on the dex files, which prints the register count of each function. The disassembly showed the read of the empty register.

## The fix

By 11:54 I had pushed a fix that moved twenty state variables for dialogs, viewers and bookkeeping into a class called `ChatUiState`, held by one `remember`. The class is marked `@Stable`, so the screen still updates when a value changes. That brought the count down to 235, and a comment on the class notes that new variables belong there.

Splitting ChatView into smaller functions would be cleaner, though I did not want to rewrite the most used screen in a hurry.

## A check on every push

At 13:10 I added `scripts/check-dex-registers.sh`. It unzips the built app, reads the register count of every method and fails at 245. The error message suggests moving state into a class or part of the screen into its own composable.

On 26 October I found that the script passed when `dexdump` printed nothing. Reading no methods now counts as a failure. On 18 December a new version of the build tools was only half installed and had no `dexdump` in its folder. The script now looks through all installed versions.

A device check now has to open the screen that was changed.
