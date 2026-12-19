Hook: I ran my deploy script, watched it finish without a single complaint, and kicked everyone off the server to ship a change that was never in the build. It was the third time a deploy had lied to me, and the first time I wrote down why.

On 8 December I'd made a change to Social, the part of the app with the Feed, posts and Explore, and I shipped it the way I ship most server changes, with my usual deploy script. The script built the server, copied it onto the machine it runs on, restarted it and reported success. Nothing changed. The bug I'd fixed was still there, exactly as before, but every phone that had been connected to the server had been disconnected by the restart anyway, so the deploy carried all of the cost and none of the result.

## Two programs, one script

The explanation was simple once I saw it, and slightly embarrassing. The server isn't one program. The messenger, which handles chats, calls and accounts, and Social, which handles the Feed, posts, Explore and turning uploaded videos into smaller versions for phones, are separate binaries. A binary is the finished, ready-to-run program that the code gets compiled into, and these two are built from separate starting points in the code.

My usual deploy script builds the messenger and only the messenger, so I checked which pieces of code actually go into it. In Go, a program pulls in other code by importing packages, which are folders of related code, and you can ask the tools for the full list of packages a program depends on. The messenger's list didn't contain a single piece of the Social code. Whatever I changed in Social, that script would never ship it, so running it for a Social fix was just a pointless restart that still dropped everyone's connection.

Social has its own deploy script, and I simply hadn't used it. To be fair to myself, nothing told me so. The build passed, the copy worked, the service came back and the health check, the small address the server answers to say it's alive, said all was well, and every one of those things was true. It was just true of a program that didn't contain my change.

## The same lie in July and August

That rhymed with an earlier and more expensive trap. Back on 17 July, on the AI gateway, which is the part of the server that passes the app's AI requests to Google, the file the running service started from and the file my build produced had different names. So when I redeployed, the new program was copied in beside the one that was actually running, rather than over it, and when the service restarted it came back on the old program.

Every check I ran looked right. The new file was there with the right fingerprint and the right timestamp, so I believed the fix was live and spent a full round of debugging chasing why it wasn't working, when the truth was that it had never run at all.

Then on 12 August a third version turned up, in the deploy script itself. It built the new program into a temporary folder, but on the Windows machine I was deploying from, the compiler and the copying tool understood that folder's name differently. So one wrote a fresh program to one place, while the other uploaded a stale one from somewhere else. The script had been shipping a stale build while reporting success, and the fix went in alongside an unrelated search feature. The fix there was to build into a folder inside the project, which both tools read the same way.

> Service status tells you nothing about what code is running.

## What "active" doesn't mean

Three silent failures, and they all taught the same thing. Service status, the operating system's little report that a program is up and running, tells you nothing about what code is running. A service can be perfectly active while running yesterday's program, or the wrong program, or a program that was never rebuilt with your change in it.

So the rule I wrote down in December is that every deploy has to be proved, either by watching the behaviour it was supposed to change or by checking the fingerprint of the program actually running, and never by seeing that the service is active. If I'm proving it by behaviour, the check has to be something the old build would fail. Otherwise a pass means nothing, because the old program would have passed it too. And before deploying at all, I work out which program a piece of code actually ships in, so I'm never again running the messenger's script for a Social change.

## No clever fix this time

There was no clever technical fix in this one, and I'd rather say so than dress it up. It was discipline, written down after getting burned more than once, and the most useful part was simply naming each trap next to the exact check that catches it.

Some of it is in the tools now. By December every build carried a label naming the exact version of the code it came from, and the health check reports that label, which turns "is the new code live?" into a question with a definite answer rather than a feeling. Two days after the Social mix-up, on 10 December, I also made the main deploy script refuse to ship anything that wasn't already saved on GitHub.

The deeper job, a safer deploy path for Social to match the one the messenger got in late November, is still one I do by hand. But the next time I fix something in the Feed, I know which script to run, and I know the restart alone proves nothing.
