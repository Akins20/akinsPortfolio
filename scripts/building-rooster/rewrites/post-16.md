Title: Replacing libsignal because of its licence
Hook: Rooster is closed source and libsignal is under the AGPL. I replaced it with vodozemac, and version 1.98.0 went out the next day.

On 7 December I was adding an open-source credits screen to Rooster's settings when I stopped at one entry. One-to-one encryption ran on `libsignal` version 0.99.2 under GNU AGPL version 3. AGPL is a share-alike licence: embedding the library means offering your whole app's source code to users under the same licence. Rooster is closed-source, so every Android release on Google Play since adding `libsignal` was out of line with that licence. The unreleased iPhone app was not affected.

## Two clean seams

Everything using `libsignal` sat behind two internal seams. One generated a phone's enrolment keys and the other ran encrypted sessions between phones. About four files on each platform touched `libsignal` directly. Groups used my content-key scheme on top, 60-digit security codes came from the account key, and stored history lived decrypted inside the phone's SQLCipher database.

## Five options weighed

That morning I compared five ways out. Complying by publishing full client source under AGPL was fastest and also covered past releases, at the cost of making both clients open-source. Asking Signal for a separate licence cost nothing to try, though Signal publishes no commercial terms or timeline; I emailed them in parallel anyway.

The third option was `vodozemac`, the Rust implementation of Olm used by Matrix and Element under the Apache 2.0 licence. Least Authority audited `vodozemac` in 2022. A researcher reported issues in February 2026, Matrix disputed how serious they were and fixed the main one in version 0.10.0, so I pinned to 0.10.0 or later. Olm mapped cleanly onto my session seam. The downside was dropping Signal's post-quantum PQXDH handshake back to classical X25519 until Matrix adds post-quantum support.

The fourth option was MLS, a strong standard for large groups that would have meant rewriting both one-to-one and group layers, so I left it for later. The fifth was writing the protocol myself over audited building blocks to keep post-quantum security, which needs a paid audit costing tens of thousands of dollars before shipping.

Publishing closed-source clients was out, so I picked `vodozemac` and kept the Signal email open.

## One cutover for both phones

With a small user base and server-enforced minimum versions, a single cutover stopped shipping `libsignal` right away. Both Android and iPhone now call a thin Rust crate wrapping `vodozemac` through UniFFI, a tool that turns Rust into Kotlin and Swift bindings. The cutover was committed on 7 December and shipped in version 1.98.0 on 8 December with `libsignal` removed.

On first launch after updating, each phone registers a new Olm device under the same account and drops old peer sessions so the next message starts fresh. The server hides remaining `libsignal` devices until they update. My initial plan proposed re-signing everything in a new format, yet what shipped kept the account key in `libsignal`'s exact signature format, verified both ways. Existing 60-digit security codes, device-approval signatures, escrowed keys and local history all carried straight over.

The credits screen went in that morning listing `vodozemac` and its underlying crypto libraries. Removing a code generator from the phone builds also shrank the iPhone encryption library from 19 MB to 5 MB.

## What remains open

I accepted the temporary fallback from PQXDH to classical X25519 without advertising encryption changes in the app or on the site. My written plan had estimated two to three weeks of work.

Replacing the library fixes version 1.98.0 onward, while earlier Play Store releases still need a lawyer's review before any investor conversation or App Store submission. On 14 December a check of open plans flagged the `libsignal` plan because its first line still said nothing had been built. I updated it to record the cutover and left only the legal review open.
