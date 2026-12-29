Title: Two GitHub accounts on one Windows laptop
Hook: Personal pushes went out under my work account because Git stores one HTTPS login per host. SSH remotes with an alias per account fixed it.

I use two GitHub accounts on one Windows laptop, a personal one and one for my job. Pushes to my personal repositories were going out under the work account. Other pushes never ran because PowerShell rejected chained commands.

## One login for all of github.com

Git can talk to GitHub over HTTPS, with a stored username and token, or over SSH, with a pair of keys.

I had set up SSH with an alias for each account. An alias is a second name for github.com in SSH's settings, with its own key.

Some of my personal repositories had HTTPS remotes, and SSH aliases do not apply to those. Git's credential helper handled them. Mine was set to `store` for the entire machine, which keeps one login per host, and the one for github.com was my work account.

Pushing to one private repository failed with "Repository not found". It existed, and the work account had no access to it. GitHub says "not found" in that case so that it does not reveal private projects.

## The change

I switched each personal repository to SSH with `git remote set-url origin git@<personal-alias>:<owner>/<repo>.git`. `ssh -T` with the alias shows which account GitHub recognises, and after that check the rejected commits went through under the right name.

I set the SSH remote on a new personal repository before the first push, and leave the work repositories on HTTPS.

## Pushes that never ran

The terminal on that laptop is Windows PowerShell 5.1, which does not support `&&`. I had typed lines such as `cd X && git push`. PowerShell reads the entire line first, cannot parse it, and runs none of it, not even the `cd`. It prints an error, which is easy to miss, and at least one push I thought was done had never started.

In that shell I use `;` or separate lines, and I look for an error first when a command seems to have done nothing.

GitHub's command-line tool is signed in to one of the two accounts. For the other account I use the browser when a check has to run again.
