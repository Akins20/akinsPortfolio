Title: Getting back in after a reinstall on your only phone
Hook: After a reinstall, Rooster asked me to approve the phone from the one I had just wiped. The server now recognises the same phone and releases lost keys.

When I uninstalled and reinstalled Rooster on my only phone, the app did not recognise the phone. It told me to approve the new device from my old phone, which was the same phone I had just wiped. My encrypted cloud drive was also unreachable because its master key had lived only on the copy I deleted.

## Rejecting a single-device lock

In my notes on 30 October, my first instinct was a single-device lock that forbade two phones on one account. I even wrote down that WhatsApp would not allow two phones either. Checking showed I was wrong on both counts. WhatsApp has allowed up to four companion devices alongside a phone since 2021. More importantly, a device lock would not save keys wiped by an uninstall, and it would break the cloud drive's recovery path where one approved phone vouches for another.

## Install hints and key release

I split the reinstall fix into two parts and built both in a day.

First, an uninstalled copy had stayed listed as active for 45 days until the server's stale-device sweep retired it. Senders kept sealing messages to it, and the fresh install asked it for approval. Each phone now sends an install hint, an HMAC of Android's per-app device ID mixed with the account ID. An HMAC is a keyed one-way fingerprint, so the server sees when the same install returns without learning the raw ID, and the hint is never shown. When a reinstall sends the same hint, the server retires the earlier copy with the reason "replaced".

Second, an account pinned its master key first-writer-wins with no way to replace an orphaned key. A new server route now lets an approved phone release a master key that no phone holds, or just the history root for chat backups. Normal first-writer-wins setup can then mint a fresh key. Nothing is wiped right away. The old key record, its escrowed copy and the backup pointer stay parked for 30 days, and backup files stay pinned while they wait.

The server refuses release if any other phone that might hold the key was seen in the last 7 days, whether listed or retired. It ignores this phone's own earlier copies, phones the owner removed and installs marked "replaced". An endpoint tells the app which phone blocks release and until when. On sign-in, the app now picks one of four routes: approve from another phone, approve or use the recovery phrase, use the phrase, or set up as new.

## Fifteen review defects behind green tests

That first version passed every test I had. Two independent reviews then found 15 real defects. In the worst one, a phone could keep using a key that the account had already replaced, or the account could point to a key that no phone had. Both lose the cloud drive.

The fix had to run on both sides. Each phone now checks its local key against the account's pinned key at least every 10 minutes. If a key was released, the phone sets it aside instead of sealing with it. On the server, the 7-day guard checks recently seen phones, including retired ones. A check on live phones alone fails because "set up as new" retires other phones right before release, so no live phones would be left to check.

I kept cloud drive and chat backups end-to-end encrypted over a server-held key or a password-derived key. Recovery therefore works only through another phone or the recovery phrase. The reinstall flow also could not be tested on an emulator, and the server routes had to deploy before the app shipped.

## A forgotten emulator

On 17 November I hit one more problem on my own account. The day before, I had made the recovery phrase optional so a password alone could get you back in. After reinstalling, the app still asked me for the phrase. A forgotten emulator that had not run for weeks was still listed on my account and counted as an approver.

Only a phone heard from in the last 7 days now counts as able to approve, which matches the server's release guard. When another active phone exists, sign-in leads with phone approval and offers password-only setup. That same day I settled recovery for good as another phone or the phrase. That closed out both server-held keys and Android Block Store, Google's screen-lock key transfer service.
