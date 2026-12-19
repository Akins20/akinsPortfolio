Hook: The company hosting my website paused the project without warning, and in one move it took down the site, every shared link, every policy page and the check that lets Android open links straight in the app. I couldn't switch it back on quickly, so I moved the whole thing onto a server I control.

On 27 November the service that hosted my marketing-and-links site paused the project. It was a serverless host, which means I never ran a machine of my own for the site. I handed them the code and they built it, stored it and served it to visitors from their own network, which is lovely right up until they stop. From that moment every page returned error 402, the web's code for "payment required", and deploying a new version was disabled too.

## Everything that lived on one site

It wasn't only the website that went dark, and that's what made it serious. Over the months, that one site had quietly become the front door for a lot more than marketing. Every link people shared out of the app, to a status, a profile or a group invite, pointed at it, so all of those broke. Every policy page went dark along with them. And App Link verification stopped working.

That last one needs a little explaining. When you tap a link to the app's website on an Android phone, Android can open it directly in the app instead of the browser, but only if the website proves the app belongs to it. It does that by serving a small file, an association file, that names the app and the key it was signed with, and Android checks that file. With the site returning 402, there was no file to check, so links that should have opened in the app had nowhere to land.

Only I could un-pause the project, and because it was a billing matter on their side, there was no quick switch to flip. I didn't want everything the app's links depended on to wait on a third party I couldn't unblock from my end.

## A snapshot on my own server

So I rebuilt the site on infrastructure I control, the same server that already runs the app's backend. That server already held a valid certificate, the thing that lets a browser show the padlock and trust that it's talking to the real site, which saved a step.

Then I took a static snapshot of the site's production build. A snapshot here just means a folder of finished files, 16 pages plus the feeds, icons, preview images for link cards, the rest of the site's assets and, most importantly, the association files for App Links. I served that folder from the reverse proxy on the server, which is the gatekeeper program that receives requests from the internet and decides where each one goes, and I applied the site's own redirects there too.

Anything not in the snapshot passes straight through to the app's server, which already had its own pages for shared links. Cutting over took exactly one change in DNS, the internet's address book, pointing the site's main address at my server instead of the host. The site and every shared link were back the same day.

As it turned out, moving the links onto my own server flushed out some bugs of mine as well. The server's share pages had only ever been a backup for when the main site didn't answer, and now they were answering for everyone. A shared status link opened outside the app turned out to have no page at all and returned a plain "not found", so I fixed that within hours. Worse, the server's invite page still named the group behind an invite that had expired or been revoked, and showed the display name of someone who had chosen to hide from people-search. The main site's previews had always followed stricter rules, so I made the server's pages follow exactly the same ones that morning.

> The first snapshot would have shipped localhost links to the world.

## The localhost trap

One mistake was worth the scar. The site can be built in a few different ways, and two of them, the build I use for automated end-to-end tests and the one I use for quick checks against production, bake a local address into every page. That address is localhost, which on any computer simply means "this computer", and it ends up in each page's canonical address, the one search engines treat as the real one, and in the preview links that chat apps show. The first snapshot would have shipped localhost links to the world. It has to come from a true production build, and I wrote that down where I'd see it the next time.

## Keeping it

On 2 December I decided to keep the site on my own server for good, and that came with a real cost. I lost the host's build-and-deploy pipeline, the machinery that rebuilt and published the site automatically whenever I pushed a change, so every change is now a manual build, snapshot and swap.

A week later, when I added a blog to the site on 9 December, another trap surfaced. The reverse proxy only hands the snapshot the paths it explicitly lists, which keeps everything else safely going to the app's server, but it also means that a brand new section of the site isn't served until I add it to that list. Until I did, every blog address fell through to the app's server, which had never heard of a blog and answered "not found". I changed the server first and then brought the copy in the repository in line with it.

I accepted the manual pipeline because owning the failure was worth more to me than the convenience I lost. When something breaks now, it breaks on a machine I can reach, and the fix is one line in a list I keep myself.
