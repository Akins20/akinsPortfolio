Title: On-device features for phones with 2 to 4 GB of RAM
Hook: Scam warnings, quick replies and smart downloads in Rooster run on the phone. The first wave had to add less than 500 KB to the app.

Rooster's messages can be read only on the phone, so features that use them have to run there. I wrote a first plan for this on 26 October and had built none of it a month later. On 24 November I wrote a new plan and finished the first wave in three days.

## The phones

I started with the market. StatCounter's figures for Nigeria for the year to October 2026 show Tecno at about 21 percent, Infinix and Samsung at about 17 each, Xiaomi at about 14, Apple at about 13 and itel at about 5. I found no reliable figures on memory, so I assumed 2 to 4 GB of RAM as normal.

That ruled out most ready-made options. Gemini Nano runs on recent flagships: the Pixel 9 and later, the Galaxy S26, some foldables and a few Xiaomi and OnePlus models. Gemma 3n and Gemma 4 E2B run through LiteRT-LM and need 1.5 to 3 GB of memory and a download of about 2.6 GB. Google's offline translation has 59 languages. Yoruba, Hausa and Igbo are not among them, though its language detection recognises them.

## Two gaps in the app

Rooster had no protection against scams. Its smart replies sent the last six decrypted messages to a cloud model for each new message, and were off by default for that reason.

The new code is in the package `app/learn/`. It consists of plain Kotlin and a few small classifiers, programs that sort text into groups such as scam or normal. Each number in them is stored in one byte, so a classifier takes only a few kilobytes. Phones are sorted into tiers, and the smallest get the Kotlin part only.

## Rules I set first

Everything the phone learns is in one encrypted file, `learned.db`, locked with SQLCipher and a key from the Android Keystore. The file is excluded from backups and sync. No report from the app contains a score or a prediction. "Forget" deletes the file.

A model can make something quieter, cheaper or safer, and it can never send, block, delete or report anything on its own.

## The first wave

Scam warnings went in on 24 November at 10:54. Quick replies made from your own words, one tip a day and a ranking for stickers and reactions followed.

On 26 November I added a trained scam classifier, close-contact priority when other signals are equal, and quieter notifications for chats you never open. Smart downloads learn which chats' photos and videos you look at. There were also topic suggestions for posts and a light reordering of the Feed. The scam model can be updated as a signed download, because app releases are monthly.

## What I removed

A prompt that questioned hurtful comments was built and removed after twenty-five minutes. I cancelled a blur for explicit images before building it. Sticker labels went too, because the labels a phone gives a cartoon rarely match what people type.

On the last day a review found that six data stores treated an unreadable file as an empty one and could have overwritten what they had learned. They now save only after a successful read.

## Limits

I get no usage figures back from users. I use each phase myself for a week on test phones, and a debug page on the tester's phone shows how often the top three replies were right and how many warnings were marked "Not a scam". A cloud model would be more accurate, and features that need a full language model are not possible on these phones.

At the time of the plan the app targeted Android 16, supported Android 8 and later, had its message database at version 60, and the arm64 debug build was 76.7 MB.
