Title: Shipping emoji and stickers as signed asset packs
Hook: Rooster downloads its 16.3 MB emoji font and stickers after install. Three faults had to be fixed before they showed up on a phone.

On 26 October I noted that Rooster still had no new stickers and that the emoji looked the same as before. Five days earlier I had thirteen stickers painted, based on a laughing rooster, and they were still in the repository's design folder. The emoji font had never been built at all, so I built and shipped both that day.

## The pack

The emoji are Microsoft's Fluent 3D set. Its open licence requires the licence notice, which is on the Help screen. The 2,789 pictures make a font file of 16.3 MB in the CBDT format, which Android uses for colour pictures in fonts. EmojiCompat, Google's library for drawing emoji, needs some extra data in the file.

The font is not part of the app on the Play Store. The phone downloads it after install as an asset pack. A manifest lists every file with its size and SHA-256 hash, and is signed with an Ed25519 key. The phone checks all of this before it uses the pack. I can change emoji and stickers without a new app version.

Until the font arrives, the phone's own emoji are used. Flags and the newest emoji are not in the Fluent set and always come from the phone.

## Three faults

The sticker pack unpacked to one empty file, and the app reported it as installed. The server is written in Go, whose zip writer puts the size of a stored file after the file. Java's `ZipInputStream` on Android cannot read that and sees an empty entry. Go's reader can, so the server's tests had passed. The packer now writes checksum and size first, a test checks the bytes on disk, and the phone refuses the old form.

The installed font was not used. EmojiCompat accepts only its first setup call, and Android's startup code made that call before mine. I turned the automatic setup off. The app now starts EmojiCompat once, with the Fluent font if it is there and the usual downloadable font if not. A font that arrives during use appears after the next start.

Every emoji was cropped to its eyes and mouth. The build comes from Google's Noto emoji project and centres each picture on a canvas of 136 by 128 without scaling. The Fluent pictures are 256 pixels wide, so the build now reduces them to 128 first.

## Wi-Fi only for four days

At first the font was downloaded only on Wi-Fi, because 16 MB is a lot on a small data plan. Most Rooster users are on mobile data, so many never got it, and the app did not tell them why. On 30 October I allowed any connection.

I also changed how the phone decides that a pack is current. It compared only version numbers, so new files under the same version were ignored. It now stores the hash as well. If the font arrives during use, the app says once that it needs a restart. The Appearance screen shows the state and offers Try again.

If I rebuild a pack for the same version and one byte differs, every phone downloads the font again. So I test each build with a throwaway key and compare its hashes with the live manifest before publishing it.

A sticker in the photo editor now looks the same as in the chat, because both use this font.
