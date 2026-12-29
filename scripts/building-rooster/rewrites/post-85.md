Title: Working with AI agents on a fixed budget
Hook: One round of review agents used 3 million tokens, and the account limit stopped my work twice in four days. I now use agents for large jobs only.

I build Rooster alone, with an AI coding assistant. Many commit messages refer to me as "the owner" for that reason. Two habits caused trouble this autumn: too many extra agents, and commands in the background.

## The review agents

In August each phase of the social features was reviewed by a second agent, a copy of the assistant with the task of finding faults. That found real bugs. On 26 November a review agent caught a bug where six data stores on the phone treated an unreadable file as an empty one and could have overwritten their data.

Over time each package of work got three agents: one to plan, one to review, one to apply the results. A round over five packages used about 3 million tokens in the agents alone. A token is roughly a word or part of one, and all agents use the same account as the main conversation. Twice in four days the account reached its limit and everything stopped, with some changes half applied.

I now use agents only for very large jobs, parallel work, or tasks I ask for directly. Reviews and searches happen in the main conversation, with a careful read of the changes, the build and a check on the emulator.

## One build at a time

Gradle, which builds the Android app, writes to one folder, `app/build`. Two builds at once on Windows fight over it, and one fails with "Couldn't delete" `R.jar`. Parallel agents each want their own build, so this happened often.

I also saw the cache for KSP, a code generator, get deleted during a run, and once hit `OutOfMemoryError: GC overhead limit exceeded` with two Kotlin compilers running. Moving one build to another folder gave false errors about "internal" code, because Kotlin uses the folder to decide what is visible.

## A chain in the background

In a shell, `&&` runs the next command if the last one worked. A single `&` at the end of the line puts all of them in the background, not only the last.

I had a line that ran lint, tests, a commit and a model training run, with `&` at the end. All of it ran in the background, the commit included. The result was a duplicate commit and a second training run that started 21 seconds before the one I started on purpose. Both wrote to the same log and the same checkpoint file and shared the processor for 50 minutes.

Checks and commits now run in the foreground, and long jobs are started on their own.

## Current setup

I work in one conversation, with one Gradle build at a time. Since 3 December all checks run on my machine with `scripts/ci.sh` before every push.

Parallel agents and builds would be faster. Since the change, no work has stopped because of the token limit, and there have been no more build conflicts or duplicate runs.
