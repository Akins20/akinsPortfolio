Hook: One round of AI review agents burned about 3 million tokens and, twice in four days, used up my account's limit and stopped all my work mid-run. Around the same time, a single stray character ran my whole build chain twice.

I build the app alone, but not entirely unaided, because much of the work happens in a long conversation with an AI coding assistant. If you read the project's commit messages you can tell, since they often describe me in the third person as "the owner", as in "on the owner's word". That way of working is fast, and it has limits that aren't obvious until you hit them, and in my case two of them kept biting. Spawning extra AI helpers burned through a shared budget fast enough to halt everything, and commands I sent to run in the background quietly ran twice.

## The patch factory

The first problem grew out of something that worked well at the start. As far back as August, the commits for the social features read like a checklist of reviews, with each phase "hardened after adversarial review" and a count of the findings. An adversarial review means asking a second AI agent, a separate copy of the assistant given its own task, to attack the work and look for what's wrong with it, rather than to admire it.

Over time that grew into what I called a patch factory. For each package of work there was a planning agent, then a hostile reviewer agent, then a reviser agent that applied what the reviewer found. It felt thorough, and to be fair it did catch real bugs. A review of the on-device features on 26 November found that six of the stores holding what the phone had learned would treat an unreadable file as an empty one, which meant they could have saved over everything they'd learned.

The cost was the problem. AI models charge by the token, which is roughly a word or part of a word, and every agent reads and writes a lot of them. One factory round over five packages used about 3 million tokens in the helper agents alone, and every one of those helpers spends from the same account budget as the main conversation. Twice in four days the factory hit the account's session limit, and when that happens everything stops, so runs were killed halfway through with work half applied.

So I made a standing rule. Agents and multi-step workflows are only for jobs that are genuinely massive, truly parallel, or ones I've explicitly asked for. A review, a sweep through the code or a "check these files" job gets done in the main conversation, with plain searches, the git history and careful reading. Even when an agent is justified, I now skip the separate reviewer and reviser, because the build, a careful read of the diff and a check on the emulator catch what the reviewer used to catch, without tripling the bill.

## One project, one builder

Underneath that sits a hard limit of the machine itself, which is that one Gradle project can only have one build running at a time. Gradle is the tool that turns Android source code into an installable app, and it writes everything into a single folder, `app/build`. When two builds run at once on Windows, they fight over that folder, and the loser dies with an error saying it "Couldn't delete" a file called `R.jar`, because the other build is holding it open.

Parallel agents made this worse, since each one wants to build and test its own work. I also saw the cache for KSP, a tool that generates code during the build, wiped in the middle of a run. Once I even got an `OutOfMemoryError: GC overhead limit exceeded`, which is Java giving up because two Kotlin compilers running side by side had eaten all the memory. Moving one build into a different folder to dodge the clash only produced bogus errors about things being "internal", because Kotlin works out which code is allowed to see which from the build folder's location.

## The ampersand at the end

Meanwhile the second problem was smaller and sillier. In a command shell you can chain commands with `&&`, which means "run the next one only if the last one worked", and you can put a single `&` at the end of a line to send it to run in the background. What I hadn't appreciated was that the trailing `&` applies to the entire chain, not only to the last command in it.

So a line that amounted to "lint, then test, then commit, then train a model, all in the background" ran completely in the background, including the commit. It made a duplicate commit, and it started a second, identical model-training run 21 seconds before the one I launched properly. Both runs wrote to the same log file, interleaved and riddled with gaps of empty bytes, and to the same checkpoint file, and they split the processor between them for 50 minutes.

The rule since then is that no shell chain ever ends with `&`. Checks and commits always run in the foreground, where I can see them finish, and long jobs like training are launched as their own separate background task.

## What I gave up

Putting it together, the default now is to do the work inline, in one conversation. I map the problem, make the change, run the tests and review it myself with reads, searches, the build and the emulator, and agents are kept for work that's massive or truly parallel. There are never two Gradle builds at once, and since 3 December the project's checks run on this machine rather than on a hosted service, through a single script, `scripts/ci.sh`, which I run before every push.

Since then, running out of tokens has stopped killing runs, the fights over the build folder have gone away, and I haven't had another duplicate training run. The price is speed, because parallel agents and concurrent builds really are faster when they work. I've traded that for staying inside a fixed budget on one machine, which is slower in the moment but means a job I start is a job that finishes. The commit messages still call me "the owner", which is accurate enough, since the assistant does a great deal of the typing and I'm the one who decides when it's allowed to spend.
