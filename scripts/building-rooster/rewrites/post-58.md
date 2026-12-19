Hook: Working alone, nobody ever looked at my screens and told me what was wrong with them. So I built a reviewer that does, and then spent a surprising amount of time teaching it not to lie to me.

When you build something by yourself, the review you miss most isn't the one for your code, because compilers, tests and crash reports will tell you a lot about code. What nobody tells you is that a button is too small to hit, that an icon has no label for someone using a screen reader, or that the grey text on a grey row is hard to read in daylight. That's design review, and as the only person on the project I had none of it.

So I built a tool to do it. I called it the UI critic, and it's a command-line program, meaning one I run by typing a command rather than clicking around an app. It takes screenshots of the real app, sends them to an AI model that can look at pictures, and gets back a ranked list of findings, the worst first. Then, once I've made a change, it takes the same screenshots again and compares before and after, so I can see whether a fix really fixed anything.

## How it sees the app

Its first round on this app ran on 6 October, the day I rebuilt how the whole app looked after giving it 3 out of 10. I wrote it a brief describing the product, the people using it, the brand colours and the order of priorities, starting with whether text was readable at arm's length on a mid-range phone. I also gave it a list of disciplines to judge, from spacing and typography to motion and accessibility, which is the practice of making an app usable by people with poorer eyesight, motor difficulties or a screen reader.

To capture screens it talks to the phone through adb, the tool that lets a computer control an Android device over a cable, and grabs each screen with a command called screencap. To move around the app it taps through uiautomator, Android's testing helper, by finding buttons from their visible text or their content description, which is the hidden label a screen reader speaks aloud. It never taps fixed coordinates on the screen, since those break the moment a layout shifts by a few pixels.

Alongside the AI's opinions, it measures real facts from the page. It checks the size of every touch target in dp, Android's unit for on-screen size, where 48dp is roughly a fingertip. It lists controls with no label, measures contrast from the actual pixels and notes any crash or freeze. The vision pass uses Gemini by default, with OpenAI as an option.

## Two numbers I learned not to trust

Both of the lessons that shaped the tool were about believing a number too quickly. The first was a contrast trap. Contrast is the ratio between how bright the text is and how bright its background is, so 21:1 is black on white and 1:1 means the text has vanished, and the accessibility standard asks for at least 4.5:1. On rows with a semi-transparent tint, like the highlight under a pressed or active item, the critic kept reporting text at roughly 1:1, which would be an instant fail.

It was wrong, because it was measuring the layers before they had been composited, which is the step where a see-through tint is blended with whatever sits beneath it to produce the colour your eye actually receives. Once I composited them properly, those exact same pixels measured between 8:1 and 13:1. Since then the critic only trusts a contrast failure on a fully opaque surface, and it blends transparent layers before it believes any reading at all.

The second lesson was worse, because it invented work for me. I told the critic to tap a small colour swatch that had no label, the tap quietly did nothing, the screen stayed the same, and the critic went ahead and reviewed the unchanged screen as though it were the new one. It reported a problem that didn't exist. Now every capture is checked to confirm the screen really changed before anything downstream trusts it, and a later sweep of desktop interactions, which confirms every "no feedback" verdict against the actual pixels, removed 11 false findings in a single live run.

## Teaching it what was already settled

As the rounds went on through October and November, covering the voice recorder, the Assistant, the Social screens and Workspace, I found that the critic would happily reopen arguments I'd already closed. So I gave it a file of settled decisions, which it's told never to reopen, and a file of answers to the questions it kept asking.

That file tells the story of its blind spots better than I can. One entry explains that a report measuring chat-list times at 11.5sp had measured the wrong row, since sp is the text-size version of dp and the real times are 13sp. Another says that any report measuring raw coral as text has measured the wrong colour, because text uses a darker coral made for reading. In Workspace, the critic flagged a soft white disc floating over the screens as a stuck overlay, when it was the moon in my test account's own background picture.

## What it cost, and why it stayed

The honest cost is that a lot of engineering went into the critic rather than into the app, from capturing a native Android app to measuring pixels and wiring the whole thing into my local checks. Its measurements also mislead you with complete confidence unless you composite the layers and verify each capture first, and a tool that's wrong with authority is worse than having no tool at all.

Even so, it earned its place. An independent critique became a required step for every round of visual work, run once before the change and once after, with the settled-decisions file growing alongside it. In the end the tool left the project too, since I released it as an open-source npm package, npm being the public library where JavaScript tools are shared, along with a skill for code editors. The reviewer I never had is now one that anybody can install, and it still checks that the screen actually changed before it says a word.
