Title: Getting back in after a reinstall on your only phone
Hook: After a reinstall, Rooster asked me to approve the phone from the one I had just wiped. The server now recognises the same phone and releases lost keys.

I reinstalled Rooster on the only phone I had, and the app treated it as a new one. It asked me to approve it from my old phone, which was the same phone before the reinstall. My encrypted cloud drive was closed as well, because the master key for it had been stored only in the copy I had just deleted.

## Why I did not lock accounts to one phone

My notes from 30 October say that an account should only ever be active on one phone, and that WhatsApp does it the same way. When I looked it up, WhatsApp had allowed up to four extra devices since 2021.

A lock would not have helped me either. Uninstalling the app deletes the keys, whether or not there is a second phone. The cloud drive also needs that second phone, since an approved phone is what lets a new one in.

## Recognising the same phone

The deleted copy stayed on my account as an active phone for 45 days, until the server's clean-up removed it. During that time people's apps kept encrypting messages for it, and my new install was told to ask it for approval.

Each phone now sends the server an install hint. It is made from Android's ID for the app on that phone and the account ID, using a keyed one-way function called an HMAC. The server can see that the same phone has come back and cannot work out the ID behind the hint. When that happens, it retires the old copy and marks it "replaced".

## Replacing a lost key

The first phone on an account sets the master key, and there was no way to change it later. If no phone had the key any more, the drive stayed closed.

An approved phone can now ask the server to release such a key, or only the one for chat backups, and then set a new one. The server keeps the old key record and the backup files for another 30 days.

It refuses if any other phone that might still have the key was seen in the last 7 days, even one that has been retired. Earlier copies of the same phone and phones the owner removed do not count. The app can ask which phone is in the way and until when.

At sign-in the app now chooses between four ways in. You approve from another phone, you approve or type the recovery phrase, you type the phrase, or you set the phone up as new.

## Fifteen faults the tests had missed

All my tests passed. I then had the code reviewed twice, independently, and the reviews found 15 faults. The worst could lose the cloud drive for good. The key on the phone and the key on the account could stop matching, and the app showed no error.

Phones now compare their key with the account's at least every 10 minutes, and put a released key aside instead of encrypting with it. On the server I had to count retired phones too. "Set up as new" retires all other phones just before the release, so a check of active phones would find none.

I could have made recovery easier by keeping a key on the server or deriving it from the password. I decided against both, to keep the drive and the backups end-to-end encrypted. You get back in with another phone or with the recovery phrase.

A reinstall cannot be tested on the emulator, and the server part had to be live before the app was released.

## A forgotten emulator

On 16 November I made the recovery phrase optional, so that a password is enough to get back in. The next day I reinstalled the app and was asked for the phrase anyway. An emulator I had not started for weeks was still on my account, and the server counted it as a phone that could approve me.

A phone now has to have been seen in the last 7 days to count. If you do have another active phone, the app suggests approving from it first and also offers to set up with your password.
