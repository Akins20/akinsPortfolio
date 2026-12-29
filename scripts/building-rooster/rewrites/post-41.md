Title: Making sure every deployed build exists on GitHub
Hook: A rebase after a deploy left my server running a commit GitHub did not have. The deploy script now refuses commits that are not on main.

Each build of the server carries the commit hash it was made from, and the health check returns it so I can look up what is running. In December that lookup found nothing on GitHub.

## How the commit disappeared

On 8 December I deployed from my laptop. After that I fetched the changes I had pushed from my other machine and rebased. A rebase applies local commits again on top of the newest history. A commit's hash depends on the commits before it, so each of mine got a new one.

I pushed the new commits. The server was still running a build named after the old hash, which existed only on my laptop.

The code was the same. I compared the running build with GitHub's main branch and the server files were identical, byte for byte. Only the link between the live server and the repository was gone.

## A check in the deploy script

The script had relied on me doing the steps in the right order. On 10 December I put the check into the script.

Before it builds, it fetches from GitHub and tests whether the commit is part of the main branch. If not, it stops. It also stops if server files have uncommitted changes, or if there are new files that Git does not track, because then the hash would not describe the build.

In an emergency I can switch the check off for one deploy. The build then gets "-unpushed" or "-dirty" added to its label, and the health check shows it.

## Only the server's files

The repository also contains the Android app, and I often have app changes open when I need to deploy the server. So the check only looks at the server code, its operations scripts and the deploy script. App files never go into the server build.

Before this change, open app edits marked clean server builds as dirty. If the script had required a clean repository, I would have had to put app work aside before every deploy, and I would have started to skip the check.

The order I use now is commit, fetch, rebase, test, push, deploy. The script enforces the last part. In the deploys since then, the hash from the health check has matched the latest commit on main each time.
