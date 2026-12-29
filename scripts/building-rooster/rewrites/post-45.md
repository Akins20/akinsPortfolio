Title: Moving a website to my own server after a host paused it
Hook: My site's host paused the project on 27 November. I served a static copy from the app's server and had every page and link back the same day.

On 27 November the serverless host of Rooster's website paused my project over a billing matter on their side. Every page returned error 402, "payment required", and I could not deploy a new version.

## What depended on the site

The site was used for more than marketing. Every link shared from the app, to a status, a profile or a group invite, pointed to it. The policy pages were there too.

Android's App Links also stopped working. Android opens a link in the app only if the website serves an association file that names the app and its signing key. With the site returning 402, there was no file to read.

Only I could get the project resumed, and not quickly.

## A static copy

The server that runs the app's backend already had a valid certificate for the domain. I made a production build of the site and saved the result as files: 16 pages, the feeds, icons, link preview images, other assets and the association files. The reverse proxy serves that folder and applies the site's redirects. Paths that are not in the folder go to the app's server, which has its own pages for shared links.

One DNS change moved the domain. The site and all shared links worked again the same day.

## Bugs in the server's own link pages

Until then the server's link pages had been a backup, and few people had seen them.

A shared status had no page and returned "not found" until I added one a few hours later.

The invite page still showed the group's name when an invite had expired or been revoked. It also showed the display name of a person who had chosen to be hidden from people search. The website had stricter rules for this. The server's pages have followed the same rules since that morning.

## localhost in the pages

The site can be built in several ways. The builds for end-to-end tests and for quick checks write a `localhost` address into every page. It ends up in the canonical address, which search engines use, and in link previews. My first copy came from such a build, and I noticed before it went live. The copy must come from a production build.

## After the move

On 2 December I decided to stay on my own server, which meant giving up the host's automatic deploys. For each change I now build the site, make the copy and swap it in by hand.

On 9 December I added a blog and every page returned "not found". The proxy serves only the paths on its list, and `/blog` was not on it. A new section needs one new line there. I added it on the server first and then in the repository.
