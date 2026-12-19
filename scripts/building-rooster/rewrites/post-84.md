Hook: My personal projects kept receiving pushes from my work account, and a few pushes I thought had finished had done nothing at all. Both problems came from small assumptions about my own machine that I'd never once questioned.

One Windows laptop carries two GitHub identities for me, a personal account for side projects and a separate one for my day job. For a long time that worked fine, or at least I thought it did, until I noticed that pushes to my personal repositories were going out under my work account. On top of that, a couple of pushes that had looked finished in my terminal had quietly done nothing at all, and the two problems had completely different causes.

## The two ways to talk to GitHub

To explain the first one, I need to describe how a computer talks to GitHub when you push code, which is the act of sending your saved changes up to the copy that lives online. There are two common routes. HTTPS is the same secure web connection your browser uses, and it proves who you are with a stored username and token. SSH is an older, separate kind of secure connection that proves who you are with a pair of keys, one kept private on your machine and one registered with GitHub.

I had set up SSH properly, or so I believed. For each account I'd made a host alias, which is a nickname in SSH's settings file that points at github.com but tells SSH which key to use. One nickname used my personal key and the other used my work key, so in theory every repository could pick the right identity just by which nickname it used.

The trap was that some of my personal repositories weren't using SSH at all. Their remotes, the saved addresses a repository pushes to, were plain HTTPS addresses, and the SSH nicknames do absolutely nothing for an HTTPS remote. Those pushes went through Git's credential helper instead, the small piece of Git that remembers your login so you don't have to type it every time.

## A login filed under the wrong name

My credential helper was set to `store`, which keeps logins in a plain file in your home folder, and that setting was global, applying to every repository on the machine. The file is keyed on the hostname alone, so it holds at most one login for github.com, and the one it held was my work account. In other words, every HTTPS push from that machine authenticated as my work identity, no matter which repository it came from or whose project it was.

It's a bit like a house with one key hook by the door labelled "front door", when two different people live there with two different keys. Whoever hung theirs up last gets used for everyone.

The error messages didn't help. One personal repository refused a push with "Repository not found", which sent me looking for a typo in the address or a deleted project. In fact the repository was exactly where it should be, and GitHub was telling the truth from its own point of view, because the work account had been handed the credential and the work account had no access to that private repository. GitHub says "not found" rather than "forbidden" so that it doesn't reveal which private projects exist.

## Moving each personal project onto SSH

So the fix for each personal repository was to switch its remote to SSH through my personal nickname, with `git remote set-url origin git@<personal-alias>:<owner>/<repo>.git`. Before trusting it, I check the connection with `ssh -T`, which makes GitHub reply with a greeting that names the account it recognised. If the greeting names my personal account, the next push will be mine, and once I'd done that, the commits that had been rejected went up correctly under the right name.

I've now made that the order of things rather than a repair. Every personal repository gets an SSH remote through its own nickname before its first push, instead of after something goes wrong, and the work repositories stay on the HTTPS store exactly as they are, since that arrangement suits them.

## The pushes that never ran

Meanwhile the second problem had nothing to do with GitHub. The terminal on that machine is Windows PowerShell 5.1, the older version of Microsoft's command shell that ships with Windows. In most shells you can join commands with `&&`, which means "run the next one only if the last one worked", and I typed one-liners like `cd X && git push` without thinking. In PowerShell 5.1, though, `&&` isn't a valid way to separate statements at all.

What surprised me was how completely it failed. A line containing `&&` doesn't run the first half and stumble on the second, because PowerShell reads the whole line before running any of it, finds it can't parse it and runs nothing, not even the `cd`. An error does print, but it's easy to lose in a busy terminal, and at least one push that I believed was done had never started. The habit I've built since is simple, which is to give that shell `;` or separate lines, and whenever a command seems to have "done nothing", the first thing I check is whether it was ever really run.

Looking back, none of this was clever, and it was hard to spot precisely because each part looked fine on its own. The SSH setup was correct, the HTTPS store was correct for my work, and `&&` is correct almost everywhere else I've ever typed it.

Pushes now go out under the right identity, and the PowerShell separator is on my short list of things to check when a command seems to have vanished. The cost is that identity and remotes have to be managed repository by repository on a shared machine, and I can't simply set things once and forget them. GitHub's command-line tool is still signed in as only one of my accounts, so whenever a check needs re-running on the other account's repositories, I open a browser and click the button myself.
