Title: A command-line tool that reviews my UI with AI
Hook: The UI critic takes screenshots of the app, asks a vision model for faults and measures touch targets and contrast. It is open source on npm.

I work alone, so nobody reviews my screens. Tests and crash reports cover the code. They do not tell me that a button is too small or that grey text is hard to read outdoors.

The UI critic is a command-line program for that. It takes screenshots of the running app, sends them to a vision model and returns a ranked list of faults. After a change it takes the same screenshots and compares them.

## How it works

I first used it on 6 October, the day I rebuilt Rooster's look. It gets a brief with the product, its users, the brand colours and the priorities. The first priority is that text is readable at arm's length on a mid-range phone. It also gets a list of areas to judge, such as spacing, typography, motion and accessibility.

It controls the phone and takes its pictures through Android's `adb` tool. To press a button it looks for the button's text or screen reader label with `uiautomator`, since a fixed position on the screen would be wrong as soon as the layout moves.

The tool measures some things without the model: touch targets smaller than 48dp, controls without a label, and contrast, which it calculates from the pixels. It also records crashes and freezes. The model is Gemini by default, and OpenAI can be used too.

## Wrong contrast values

On rows with a semi-transparent tint, the tool reported text at about 1:1, which means invisible. It had measured the layers before they were blended, and the blended pixels were between 8:1 and 13:1. It now blends transparent layers first and reports contrast faults only on opaque surfaces.

## Reviewing the wrong screen

I told it to tap a colour swatch without a label. The tap did nothing, and the tool reviewed the old screen as if it were the new one. Every capture is now checked for a change. In a later run on desktop, checking each "no feedback" report against the pixels removed 11 false faults.

## Settled decisions

In October and November I used it on the voice recorder, the Assistant, the Social screens and Workspace. It kept raising points I had already decided. It now reads a file with settled decisions and another with answers to its usual questions.

Some of those entries correct its measurements. The times in the chat list are 13sp, but the tool had looked at the wrong row and reported 11.5sp. For coral text it had taken the plain coral, although the text uses a darker shade. In Workspace it saw a white disc and called it a stuck overlay. It was the moon in my test account's background picture.

## Publishing it

I now run the tool before and after every visual change. Anyone can install it from npm as an open-source package, and it comes with a skill for code editors.
