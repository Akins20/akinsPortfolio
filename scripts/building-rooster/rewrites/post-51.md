Title: A permission engine for organisations in Rooster
Hook: Every access check in Workspace goes through one function, decide. A deny beats an allow, and a rule on a team beats one on the organisation.

Until late October a workspace in Rooster was a set of channels with an owner and members. On 26 October I planned to turn it into an organisation with teams, job titles, managers, an org chart, a directory, roles, announcements that people confirm, an audit log, message retention, a team drive and pages. Together with the Status rework the plan came to about 112 days of work in four releases, with 25 open decisions. I settled those the next morning, 27 October, and deployed the server part the same day.

I started with permissions, because every feature on that list has to ask if this person may do this action in this place.

## One function

The check is a pure function called `decide`. It uses only its input, reads no database and changes nothing. The tests are a table of person, action, place and expected answer.

It starts from bundles, which are fixed sets of rights. Your role as owner, admin or member gives the first one. A team lead gets a lead bundle for that team and all teams below it. A team member gets a member bundle for that team only, so someone in Sales can create channels in Sales and not in Field.

A grant is an exception for one team, channel or folder. `decide` goes through the grants from the top of the organisation down, and the deepest one counts. If there are two on the same level, the one that denies wins. Whatever the grants say, the owner may do everything and a deactivated person nothing.

The server asks this on almost every message, so it keeps each organisation's rules in memory with a counter. A saved change raises the counter and the next check loads the rules again, which means that most checks read nothing from the database.

## Converting the old workspaces

A database migration turned each workspace into an organisation with one root team, and moved its channels there. The root team has no members in the data, because a member of it would be a member of everything.

I tested the migration on a database built the way the previous version left it, with a private channel, a subchannel, a group and a direct chat. A test on an empty database would not have covered those.

Channels owned by an organisation refuse end-to-end encrypted messages, because the organisation could not keep or export them. The tests also found two bugs before release: a new team lead was not added to the team's channels, and a channel's owner could not share the channel.

Every request to join is linked to a conversation. If a member is suspended, the server notes which channels they were removed from and puts them back in those when the suspension ends. A guest can be in one channel for 90 days, and a job that runs every ten minutes removes guests whose time is up. The limits of 100 members and 5 guests, as well as joining by email domain, apply only when enabled in a server setting.

## Retention, drive and pages

An organisation chooses how long messages are kept: 90 days, one year, three years or without limit. The messages of a person under legal hold stay whatever the setting is. The server deletes old messages in small batches, at most every six hours. The owner, and admins the owner names, can export the data. One export runs at a time, and the zip file is available for seven days.

The team drive has folders up to eight levels deep, file versions and a limit of 5 GB. I had to add folders as a place in the permission engine. Without that, a rule on a folder would have had no effect. Each team can pin 12 links, and they must be https. Pages keep their versions, refuse to overwrite a newer edit, and can be searched with FTS5, SQLite's full-text search. Organisation files do not count towards your own storage, and they stay when you delete your account.

## Deploying

I wrote a tool that copies the live database with SQLite's `VACUUM INTO`, runs the migration on the copy and reports the result. All checks returned zero problems and no row counts changed. The live database had 12 workspaces, 34 channels and 28 channel messages, none encrypted.

Seven of the workspaces had an owner whose account was deleted and no other members. After the deploy, the ten-minute job logged all seven on every run. I changed the job so that it logs each one once.

The app part came the same day, with screens for the organisation, teams, channels, the directory, the org chart, administration, joining and the drive. The app has its own copy of the permission bundles so it can hide buttons, and a test compares that copy with the server's.
