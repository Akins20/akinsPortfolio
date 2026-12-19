Hook: My one-to-one encryption ran on Signal's own library, which is free to use on one condition my closed-source app had never met. I found out while writing a page of credits, and every release on Google Play since the library went in had been out of line with that licence.

On 7 December I was adding a small page to the app's settings listing the open-source software it uses, the kind of credits screen most apps bury somewhere, when I stopped at one entry. The app's one-to-one encryption ran on libsignal, the library Signal itself is built on, version 0.99.2, and libsignal is licensed under the GNU AGPL version 3. The app is proprietary and closed-source, and those two facts don't sit together.

## What the AGPL actually asks

An open-source licence is the set of conditions under which you're allowed to use someone else's code for free, and they range from very relaxed to very demanding. The AGPL is at the demanding end, because it's a share-alike licence. You may build libsignal into your app, but only if you offer the source code of that whole app to its users under the same licence, rather like a recipe you can use freely so long as you publish every recipe you put it in. I hadn't done that, which meant every Android release on Google Play since libsignal went into the app had been shipping out of line with its licence. The iPhone app hadn't been released yet, so it wasn't affected.

The one piece of good news was how well the library had been fenced off. Everything libsignal did sat behind two internal seams, one that generates the keys a phone enrols with and one that runs the encrypted sessions between phones. A seam is simply a doorway the rest of the code has to go through, and here that meant about four files on each platform touched libsignal directly while the rest of the app never saw it. Groups used my own content-key scheme on top of those sessions, the sixty-digit security codes came from the account key rather than from libsignal, and stored history was already decrypted into the phone's own encrypted database. Swapping the library would mean replacing what sat behind two doors, not rebuilding the house.

## Five ways out

I wrote the options up that morning and weighed five of them. The first was to comply rather than replace, by publishing the app's source under the AGPL. It was the cheapest and quickest, and the only option that could also tidy up the releases already out, since I could offer source for those too, but it would make all the client code of both apps public. The second was to ask Signal for a separate licence, which costs nothing to try but has no known outcome or timeline, because Signal publishes no commercial terms.

The third was vodozemac, the Rust implementation of Olm that Matrix and Element run on, under the relaxed Apache 2.0 licence. Rust is a programming language favoured for security code because it rules out whole classes of memory bugs. Vodozemac was audited by the security firm Least Authority in 2022. In February 2026 a researcher reported some issues with it, and while Matrix disputed how serious they were, it fixed the main one in version 0.10.0, so I'd pin to that or later. Its Olm protocol maps almost one to one onto my session seam. The catch is that it would drop the post-quantum handshake, PQXDH, which is designed to resist future quantum computers, back to the classical X25519 handshake until Matrix adds a post-quantum step of its own.

The fourth option was MLS, a newer standard that's excellent for large groups but would mean rebuilding both the one-to-one and group layers, so I noted it as worth revisiting for large groups later. The fifth was to write the protocol myself on top of audited building blocks, which keeps the post-quantum protection, but brand new crypto code that nobody else runs must not ship without a paid audit, and those cost tens of thousands of dollars and up.

My own plan said to settle the first question before anything else, which was whether publishing the source was acceptable, since if it was, complying would be the cheaper and more honest fix. It wasn't, so I went with vodozemac, and I emailed Signal in parallel to ask about a separate licence.

## Moving both phones in one cutover

Since the user base was small and the server can require a minimum app version, a clean cutover made more sense than running both libraries side by side, which would have meant shipping libsignal for even longer. Both phones now talk to a thin Rust crate of my own, a small package of Rust code that wraps vodozemac, exposed through UniFFI, a tool that turns one piece of Rust into code that both Android and the iPhone can call. The switch was committed on 7 December and shipped in version 1.98.0 the following day, and libsignal is no longer part of the app at all.

On its next start, each existing phone creates a new Olm device under the same account and publishes fresh keys, and the server hides devices still on libsignal from everyone else until they update. Peers' old sessions are dropped, and the first message to anyone opens a new one. My plan had called for moving every signature over to a new format and re-signing everything, but what I actually shipped kept the account key in libsignal's exact signature format, checked against libsignal's own signatures in both directions. That's why the security codes people had compared, the signatures vouching for each phone and the escrowed keys all carried straight over, while history survived because it had never depended on the old sessions in the first place.

The credits page that started all this went in the same morning, listing vodozemac and the cryptography libraries underneath it. Moving a code generator out of the phone builds while I was at it also took the iPhone's encryption library from 19 MB down to 5 MB.

> Replacing the library stops the problem going forward, but it doesn't undo the releases already out.

## What stayed open

I accepted the temporary loss of post-quantum protection, falling back to classical X25519 until Matrix ships its post-quantum step, and I said nothing about it in the app or on the site, in keeping with my rule of never selling encryption as a feature. My plan had sized the whole move at about two to three weeks of focused work.

The rest isn't an engineering question. Replacing the library fixes things from 1.98.0 onwards, but the releases before it still went out with libsignal inside under the AGPL, and those need a lawyer's review before any investor conversation or an App Store launch. A week later, on 14 December, a recheck of my open work flagged the libsignal plan as unfinished, because its first line still read that nothing in it had been built. I rewrote that line to say what had shipped, and left one item open underneath it, the legal point, which is mine to settle.
