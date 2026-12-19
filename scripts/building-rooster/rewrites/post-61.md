Hook: The complaint was that nothing had changed in the emoji or the stickers, and it was completely right. The sticker pack was sitting unbuilt in a folder, and the custom emoji font had never been compiled at all.

The note was blunt, saying there were no new stickers and no difference in the emoji, and it was correct for the dullest possible reason. Five days earlier I'd had a set of stickers painted, thirteen of them grown from a laughing rooster I liked, all fitted to one frame, and they sat in the design folder of the repository where nothing on a phone could ever reach them. The custom emoji font I'd been planning had never actually been built either. There was nothing new to see because I'd never shipped the thing to see.

So on 26 October I built both. The stickers went out first, through a system I'd been preparing for exactly this, and the emoji font followed in the very next change.

## Sixteen megabytes that don't live in the app

The emoji are Microsoft's Fluent 3D set, released under an open licence, which means I can use them as long as their licence notice travels with them, and it now sits in the app's Help screen. There are 2,789 of them, built into a 16.3 MB font file in a format called CBDT, which is the way Android stores colour pictures inside a font, plus the extra data that a library called EmojiCompat needs. EmojiCompat is Google's tool for drawing emoji consistently, whatever the phone's own font happens to be.

Rather than bake 16 MB into the app you download from the Play Store, I ship the font as a signed asset pack that the phone fetches after install. An asset pack is a bundle of files the app downloads separately, and signed means it comes with a manifest, a short list of every file and its fingerprint, sealed with an Ed25519 signature, which is a cryptographic stamp only my key can make. The phone checks that stamp, along with each file's size and its SHA-256 hash, a fingerprint that changes if a single byte does, before it trusts anything. That lets emoji and stickers change without me releasing a new version of the app.

Until the font arrives, the phone uses its own emoji. Flags and the very newest emoji aren't in the Fluent set, so those fall back to the phone's own pictures by design.

## Three traps I found by deploying

None of this worked the first time I put it on the emulator, and all three problems hid behind things that looked fine. The first was that the sticker pack unpacked into a single empty file and the app still called it installed. My server is written in Go, and Go's zip writer adds a small trailer called a data descriptor after each stored file, which tells the reader the file's size after the fact. Java's ZipInputStream, which Android uses to unpack zips, can't work out the size of a stored file that way, so it read every entry as empty. Go's own reader handled it happily, which is why my server-side tests passed. The packer now writes each file's checksum and sizes up front, a test checks the actual bytes on disk, and the phone rejects any entry shaped the old way.

The second trap was that the emoji font never took over, even once it was installed. EmojiCompat ignores every setup call after the first one, and Android's own startup code had already made that first call before mine ran. I switched that automatic setup off, so the app now starts EmojiCompat exactly once, with the Fluent font when the pack is there and the usual downloadable font when it isn't. That means a font that arrives halfway through a session only appears the next time the app starts. There's a tempting function for swapping it live, but it would let the screen try to draw text with a font that was still loading, so I left it alone.

The third was visual and slightly comic. The build pipeline I borrowed from Google's Noto emoji project centres each picture on a 136 by 128 canvas without scaling it, and the Fluent pictures are 256 pixels across, so every emoji was cropped down to its eyes and mouth. The build now shrinks each one to 128 first.

## Wi-Fi only, for four days

My first instinct was to fetch the font only on Wi-Fi, because a 16 MB surprise on a capped mobile plan didn't feel like a feature. That lasted four days. On 30 October I reversed it, since most of the people using the app are online on mobile data, so for many of them the font was simply never arriving and nothing told them why. I decided that downloading the whole font once was worth everyone having it, so it now fetches on any connection when the app opens.

The same fix exposed a quieter flaw. A pack was judged current by its version number alone, so if I republished the same version with new files, every phone would ignore it forever. Now the phone records the hash of what it installed beside the version, and a changed hash counts as newer. The app also tells you once to reopen it when the font lands mid-session, and Appearance shows where your emoji stand, with Try again if a download failed, which matters because until then the whole asset system had failed silently.

That hash rule is also the biggest risk in the design. If I rebuild a pack and its bytes come out even slightly different for the same version, every phone decides its copy is stale and downloads the whole font again, charged to people's data. So every asset build is first rehearsed with a throwaway signing key, and its hashes are compared against the live manifest before anything goes out.

Since 26 October the emoji and stickers have updated on their own schedule, separate from app releases. A sticker on a photo in the editor now matches the one in the chat, because both are drawn through the same font, and none of them are cropped to their eyes any more.
