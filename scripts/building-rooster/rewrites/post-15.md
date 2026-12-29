Title: How account recovery works without a server key
Hook: You get back into Rooster from another phone or with a recovery phrase. I decided against security questions, server-held keys and Block Store.

Getting someone back into an encrypted account and cloud drive after losing a phone, without giving the server decryption power, took three months of changes. Most of the work was deciding which convenient shortcuts to turn down.

## Cloud drive codes: 30 characters down to 6

On 20 August I added a cloud drive master key, the single secret that locks every file in the drive. To recover it on a new phone, the app generated a 30-character code for the person to write down. The server keeps a copy wrapped with that code and cannot open it.

Later that morning I shortened new codes to 6 characters while keeping existing 30-character codes valid. Six characters give about 30 bits, roughly a billion possibilities. To slow guessing, I set PBKDF2, the key derivation function turning a typed code into a key, to 600,000 rounds and restricted wrapped-key downloads to the account's signed-in sessions. Even at 600,000 rounds, a leaked wrapped copy can be cracked offline by a determined attacker. I wrote that weakness down in the code and commit.

## Account recovery with Argon2id

For account recovery I ruled out a WhatsApp-style 6-character code. WhatsApp makes a short code safe using hardware security modules on its servers, tamper-resistant boxes that count wrong guesses and lock permanently after a few tries. Without that hardware, a short code has only its raw combinations for protection.

Account recovery instead uses a user-chosen phrase of at least 12 characters or a generated phrase of 16. The app hashes it with Argon2id, a key derivation function that demands both processor time and memory on every guess. Mine uses 32 MiB of memory over 3 passes. In version 1.85.4 on 5 October, chat backups moved under that phrase onto a fresh key that no 6-character code had ever protected.

## Making the phrase optional

On 16 November I made the recovery phrase optional, like optional two-factor authentication. People struggled to keep a second secret beside their password and locked themselves out. A solo phone with no approved device now sets up encryption again on its own with a password. If the account already has a phrase, cloud and backup keys stay parked until the user enters it. Because the phrase is optional, anyone with your login password can enrol a new phone for future messages, and contacts see a note that your security code changed.

On 16 November I also considered and rejected security questions like a first pet's name or home town. The recovery secret is an encryption key, not a login check. Low-entropy answers that can be found online would let an attacker crack wrapped keys offline. That day I suggested Android Block Store, a Google service that syncs keys under the phone's screen lock. On 17 November I ruled out both server-held keys and Block Store, locking recovery to another phone or the recovery phrase.

## Porting Argon2id for iPhone

On 6 December, while adding encryption to the iPhone app, I hit an Android-only dependency in the Argon2id library. An iPhone must derive the same bytes from the same phrase to open an Android backup. I rewrote Argon2id in shared code and checked it against the official test values and the Android library until every byte matched.
