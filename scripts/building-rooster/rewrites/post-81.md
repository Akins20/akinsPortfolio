Hook: One new line in an existing piece of code made the app close the moment it opened. It compiled cleanly and every test passed, and it was already on the main branch before an emulator showed me what it did.

The fix commit, at 8:51 in the morning on 20 November, has the most embarrassing title in the whole history of the project, which is simply "the app opens again". Nine minutes earlier I had pushed a feature that let you add someone else's status to your own, with a little "From Ada" credit linking back to the original, and from that moment the app wouldn't start at all.

## A feature switched off that still crashed everyone

The part that stung was that the feature itself was hidden. Reshares sat behind a server switch that stayed off unless I named it in the app's feature list, so nobody using the app could even see the new buttons. The server half had gone out at 8:29 with all the careful rules, such as only allowing reshares of statuses shared with everyone or with contacts, letting each author opt in per status and allowing only one hop. The line that broke everything was a small piece of glue in the phone's half. Yet the crash happened on launch, for everyone, before any switch was ever consulted.

To explain why, I have to introduce a ViewModel. On Android, a ViewModel is the object that holds a screen's data and logic, so that the data survives things like the phone being rotated, and the one for Status is created as the app starts. That means any code that runs when it's built runs on every single launch, whether or not anybody ever opens Status.

The new code needed to know about authors the person might not recognise, since a reshare names someone from outside their contacts. So I added a small watcher that kept an eye on the list of statuses grouped by author and looked up any unfamiliar names. A watcher like this, in Kotlin, is a coroutine, a lightweight background task, collecting a StateFlow, which is a value that announces every change to whoever's listening. I put it in the obvious place, an existing `init {}` block, which is the code Kotlin runs while it's building an object.

## Top to bottom, every time

The problem was where that init block sat in the file. It was near the top of StatusViewModel, while the flow it watched, `_byAuthor`, was declared further down. Kotlin builds an object strictly from top to bottom, running each property's starting value and each init block in the order they appear. So when the init block ran, the line that would create `_byAuthor` simply hadn't happened yet, and the watcher reached for a flow that didn't exist.

What came back was a NullPointerException, an error that means "you used something that was empty", thrown inside the ViewModel while it was still being built. Since that ViewModel is built on launch, the app closed as it opened.

It's a little like reading a recipe that says "stir the sauce" in step two, when the sauce is only made in step five. A person would notice the problem straight away, but the compiler, the program that turns my code into an app, doesn't flag a forward reference from an init block to a property declared below it.

## Why nothing caught it

Looking back, every safety net I had was pointed somewhere else. The compiler was happy, and the unit tests passed because this project doesn't unit-test its ViewModels, so none of them ever built a StatusViewModel. An Android ViewModel only really comes to life inside a running app on a device, which meant that installing the build and opening it was the only thing that could have shown me, and I had pushed before doing that.

The fix itself was two small moves. I took the watcher out of the old init block and gave it a fresh init block of its own, placed directly beneath the declaration of `_byAuthor`, with a comment explaining that it lives there because properties are set up in order. The comment even records the date, so that anyone tidying the file later understands why two init blocks sit apart instead of being merged.

## The rules I took from it

From then on I've followed two rules. When I add something to an existing init block, I check that every property it touches is declared above it. If a new block depends on a property, I put a fresh init block directly under that property rather than extending an older one higher up. I'd rather have three small init blocks in the right places than one tidy block in the wrong one.

The bigger rule is about process, since I never push a change to the app without first installing the build on the emulator, the pretend phone that runs on my computer, and opening it. This wasn't the first time a bug like this had slipped through. Back in October every chat had crashed on open because of a compiler quirk that only showed itself when the screen's code first loaded on a phone. Both times the build was perfectly fine as far as the compiler and the tests could tell.

That's the pattern I keep running into with Android. The most dangerous bugs show up at the moment a piece of code is first loaded or first run on a real device, and never earlier. The price of guarding against that is friction, because every change now costs an install and a launch on a single slow emulator before I'm allowed to push it.

I accept that cost, since the alternative is what happened on 20 November, when for nine minutes the main branch held a version of the app that couldn't get past its own opening screen. The commit that fixed it moves four lines of code, and three of the lines it adds are the comment explaining why.
