Hook: How do you get someone back into an encrypted account after they lose their phone, without giving the server the power to read their data? Most of my answer turned out to be a list of things I refused to build.

The question sounds simple. Someone loses their phone, buys a new one and wants their encrypted account and cloud drive back, and the only rule is that the server must never gain the ability to read their data along the way. Every easy answer to that question quietly breaks the rule, so most of the work was deciding what not to build, and I changed my mind more than once over about three months.

## Thirty characters, then six

The cloud drive came first. On 20 August I gave it a master key, a single secret that every file in the drive is ultimately locked with, so that the drive could survive losing the phone. To get it back on a new phone, the app generated a 30-character recovery code for the person to write down. The server keeps a wrapped copy of the master key, meaning a copy locked with that code, which it stores but can never open.

Later that same morning I shrank the code to six characters, as a product decision, because thirty characters is a lot to ask anyone to keep. I wrote down plainly, in the code and in the commit, what that cost. Six characters is about thirty bits, a way of measuring how many guesses it takes to be sure of finding a secret, and thirty bits is roughly a billion possibilities, which a computer can work through.

To compensate, I raised the work it takes to test each guess. A key derivation function, or KDF, is the recipe that turns a typed code into an actual key, and you can make it deliberately slow. I set the one I used, PBKDF2, to 600,000 rounds, so every guess costs real computing time. I also made sure the wrapped copy is only ever handed to the account's own signed-in sessions. Even so, I accepted that if a wrapped copy ever leaked, a determined attacker could crack it offline, meaning on their own computers with no server counting their attempts. That's a documented weakness I chose with my eyes open, not an accident. That same day I also made sure the old thirty-character codes people had already written down would keep working, because nobody should be told a code they were given has stopped being theirs.

## Why I didn't copy WhatsApp

For getting back into the account itself, my first idea was a short six-character code like the one WhatsApp uses for its encrypted backups. The pushback I gave myself was simple. WhatsApp can make a short code safe because the guessing happens against a hardware security module on its servers, a tamper-resistant box that counts wrong guesses and locks for good after a handful, and this app doesn't have one. Without that box, a short code is only as strong as its number of possibilities, and six characters isn't enough.

So for account recovery I settled on a recovery phrase of at least 12 characters chosen by the person, or a generated one of 16. It's turned into a key with Argon2id, which is a newer and harder KDF that is slow and also needs a lot of memory for every guess, so an attacker can't simply throw cheap hardware at it. Mine uses 32 MiB of memory over three passes. In version 1.85.4 on 5 October, chat backups also moved under that phrase, onto a key that no six-character code had ever protected.

## The day the phrase became optional

By November I'd seen how people actually got on with it, and on 16 November I made the recovery phrase optional, the way two-factor authentication is optional on most sites. My reasoning at the time was that a password should be enough to get in, that people already struggle to keep one password, and that a second secret was locking out exactly the people who didn't have it. A phone with no other approved phone to vouch for it now sets up encryption again on its own and asks for nothing. If the account does have a phrase, the cloud and backup keys are left waiting for it, so the person can bring them back later if they find it.

That same day I proposed security questions to myself, the familiar "name of your first pet" kind, and refused them. The phrase isn't a password check, it's an encryption key that locks the cloud and backup keys, and answers like a pet's name or a home town have very few possibilities and can often be found online. If the server held keys wrapped under those answers, anyone who got hold of them could guess their way through offline, which would quietly end the end-to-end protection while looking like a friendly convenience. I suggested Android's Block Store instead, a Google service that keeps keys encrypted under the phone's own screen lock and restores them when you move to a new phone with Google's transfer.

## What I settled on, and what it costs

On 17 November I settled recovery for good as another phone or the phrase, and nothing else. That closed the door on a key held by the server and on Block Store too, which I had recommended only the day before.

The trade-offs are worth stating plainly. Because the phrase is optional, anyone who has your account password can set up a new phone and receive your new messages from then on. Your contacts will see a note that your security code changed when that happens. The short code on the cloud drive is still crackable offline by a determined attacker who gets hold of its wrapped copy. Both are deliberate, and both are written down rather than hidden.

> The phrase isn't a password check, it's an encryption key.

The last piece came on 6 December, when I was bringing the iPhone app up to the same encryption and hit a snag, which was that the Argon2id I'd been using came from a library that only runs on Android. An iPhone has to produce exactly the same key from the same phrase, or it could never open a backup an Android phone made. So I rewrote Argon2id in plain shared code that both phones run, and checked it against the official test values and against the old library's own output until every byte matched.
