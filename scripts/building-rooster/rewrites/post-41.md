Hook: After an ordinary deploy, my server cheerfully reported that it was running a version GitHub had never heard of. The code itself was fine, but the commit the live server named existed on exactly one laptop.

Every build of my server carries a label saying exactly which version of the code it was made from, and the health check, the small address the server answers to say it's alive, reports that label to anyone who asks. The label is a commit hash, which needs a word of explanation. Every time I save a set of changes in Git, the tool I use to track the history of the code, it gives that save a long unique fingerprint made from its contents and its place in the history. That fingerprint is the commit hash. If the health check names a hash, I should be able to look it up on GitHub, where the official copy of the code lives, and see precisely what's running.

In December I looked it up, and GitHub had never seen it.

## How a fingerprint goes missing

The sequence that caused it was completely innocent, which is part of why it bothered me. On 8 December I deployed the server from my laptop, and only afterwards did I bring my laptop up to date with changes I'd pushed to GitHub from my other machine. I did that with a rebase, which takes the commits I'd made locally and replays them on top of the latest official history, as if I'd written them after everything else.

The catch is that replaying a commit gives it a brand new fingerprint, because a commit's hash depends on what came before it, and what came before it had changed. So the commit the server was named after vanished from my history, replaced by an identical copy with a different hash, and that identical copy was what I then pushed to GitHub. The live server was still proudly naming the old hash, a fingerprint that existed only on my laptop and nowhere else in the world.

To be clear, nothing was actually wrong with what was running. When I compared them, the server code in the running build was byte-for-byte the same as the code on GitHub's main branch, just filed under a different name. But production no longer traced back to the repository, and that's its own kind of wrong, because the whole point of the label is that I can walk from what's live to the exact code behind it without trusting my memory. I spotted it by reading the health check and flagged it straight away.

## Rules that lived only in my head

The deeper problem wasn't the rebase. It was that my deploy process relied entirely on me doing things in the right order every time, and I'd just shown that I wouldn't. So rather than promise to be more careful, I put the rule into the tool, and on 10 December I changed the deploy script, the small program that builds the server and copies it onto the machine it runs on.

Now, before it builds anything, the script fetches the latest history from GitHub and checks that the commit I'm about to deploy is already part of the official main branch. If it isn't, the script refuses to go on. It also refuses if there are uncommitted changes, or new files Git isn't tracking yet, in the parts of the code that end up on the server, because a build containing unsaved edits would name a commit that doesn't fully describe it.

For a genuine emergency there's a way to override the check, a setting I have to switch on deliberately for that one deploy. Even then, the build gets branded so the state is obvious, with "-unpushed" or "-dirty" tacked onto the end of the label, so anyone reading the health check would see at a glance that this build isn't something they can look up.

## Strict about the right files

One detail saved me from building a guard I'd have learned to hate. The checks only look at the server's code, its operations scripts and the deploy script itself, rather than the whole repository. That's because the same repository holds the Android app, and I'm very often halfway through some unrelated change to the app when I need to ship a server fix.

If the script had insisted on a perfectly clean repository, I'd have had to tuck away my half-finished app work every time I deployed the server, and a guard that gets in the way that often is a guard you end up switching off. The app's files never go into the server build anyway, so there's nothing to protect by checking them. Before this change, those open app edits had even been marking perfectly clean server builds as dirty, which made the label less trustworthy, not more.

Scoping the check to the files that actually ship kept it strict where it matters and quiet everywhere else. That combination is what makes a rule survive, since it only ever stops me when stopping me is right.

> The point was never to be more careful. It was to make carelessness impossible.

## The order I deploy in now

The order I follow now is short. I commit, fetch, rebase, run the tests again, push, and only then deploy, and I never deploy before pushing. The difference is that the last step is no longer a promise I make to myself, because the script will simply refuse if I get the order wrong.

After the change I checked the deploys that followed, and in each of them the hash the live server reported was the same as the latest commit on GitHub's main branch. The point was never to be more careful. It was to make carelessness impossible, by moving the rule out of my head and into the script that does the deploying.

Now when I read the label on the health check and paste it into GitHub, it's there.
