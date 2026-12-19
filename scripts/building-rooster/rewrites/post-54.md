Hook: Three bugs in the app compiled cleanly and got through review, and each one only showed itself on a real running phone. One of them I then wrote a second time, six days later, in a completely different screen.

On the morning of 14 August I finished the screen for composing a post, and on paper it was done. The code compiled, which only means the computer accepted it as valid instructions, and it had been reviewed. Then I tried it on a phone and every single post failed with the same message, "Couldn't read one of the images", whichever photo I picked.

## A null that was meant to be there

To understand that one, you need to know how the app prepares a photo before uploading it. Phone photos are huge, so before shrinking one the app first asks Android how big the image is without actually loading it, because loading the whole thing just to measure it would waste memory. Android's tool for this, BitmapFactory, has a special bounds-only mode for exactly that job, where it reads the picture's width and height and hands back nothing at all, which in code is called null. Null there is the whole point, since the measurements arrive by a side door and the empty answer simply means "I didn't load the picture, as you asked".

My code had a safety check right after that call, a short Kotlin shorthand that says "if this came back null, give up". I'd meant it to catch a missing file, but what it caught was the empty answer the measuring step always gives, so the function gave up on every photo, every time. Removing the check fixed it, and I wrote a rule into my notes, which was that a bounds-only decode returns null by design and must never be guarded that way.

Six days later I made the same mistake again anyway, in the app's Cloud viewer, the screen for opening your own stored photos in full quality. Every full-quality decode quietly bailed out and the viewer fell back to a blurry 512-pixel preview. Those files are encrypted, so my first suspicion was the encryption, but the emulator, a pretend phone running on my computer, showed that the downloaded and decrypted file was identical to the original, byte for byte. That pointed away from the encryption and straight at the decoder, where the same little guard was swallowing the same expected null.

## The comment that crashed the screen

Back on 14 August, the compose bug wasn't alone, because I'd also run a review over the whole social side of the app, set up to attack the code rather than admire it. It came back with 18 findings, and 17 of them were confirmed as real.

The worst one crashed the screen that shows a single post. Comments load a page at a time, and when you post a comment the app adds it to the list straight away, so you don't have to wait for the server. The trouble came when the next page arrived from the server, because it included your new comment again, and the app appended it a second time. The list on that screen is a LazyColumn, Android's scrolling list that only draws the rows you can see, and it insists that every row has a unique key so it can tell rows apart. Two rows with the same key is a crash, so I fixed it by keeping a set of comment ids already on screen and skipping any that arrive twice.

The same review caught a run of smaller things. Going back to an earlier screen could leave the slots that hold a post, a profile or a grid showing stale content, so now they're reconciled on the way back. If a post failed to open, the comment box below it was left half-working, and now it waits behind a proper "not found" state. An expired sign-in sends you to sign in again, raw server error codes became sentences a person can read, signing out clears everything social, and replies that arrive late after you've already moved on are thrown away.

A separate dead end turned up during the same testing. An account with no social profile yet got a "not found" error, and there was no way out of it, because the button for creating a profile only appeared once a profile had loaded successfully. That's a door that only opens from the inside, so I added a "Create profile" button to the empty state. All of it was fixed two hours after the compose screen first went in, and that afternoon the app's social side shipped with posts that actually posted.

## A sheet that closed too soon

The third bug came much later, on 29 October, in the admin screens for organisations. The app uses one shared action sheet, the panel that slides up from the bottom with a list of choices, and it closes itself before it runs the choice you tapped. Closing usually removes whatever screen element opened the sheet in the first place.

On the People screen, the sheet kept its follow-up question inside itself. So when you chose to set someone's title, the sheet closed, took its own follow-up with it and nothing appeared, and the same thing happened to setting a manager, handing over, pausing, removing and holding someone. Every one of those actions silently did nothing. In the team drive, "Upload a new version" was reading which file to update from a sheet that had already disappeared. The fix was the same for both, which was that anything that has to happen after the sheet closes, such as a confirmation or a text box, must live with the screen that opened the sheet rather than inside the sheet. Then I checked every other place that uses the sheet and found the rest were fine.

## What the emulator costs and saves

That said, none of these were exotic. Every one of them would have shown up the first time someone tapped the button on a real device, and the reason they reached that point is a habit of mine. I keep the emulator switched off during long builds, because it makes each build faster and stops the two fighting over the same computer, and the price is that the device checks happen later, in batches, after the code has already been written and reviewed.

Once the compose fix was in, I checked the whole path on the emulator, from encoding the photo to uploading it, creating the post and seeing it appear at the top of the feed. The rule about bounds-only decodes is still in my notes, written down after the first time, which didn't stop me the second.
