Title: Three Android bugs that only appeared on a device
Hook: A null check broke every photo post, a duplicate key crashed the comments, and a closing sheet cancelled its own follow-up dialog.

These three bugs in Rooster compiled and passed review, and I found them only by running the app.

## Every photo post failed

On the morning of 14 August the screen for writing a post was finished. On the phone, each post failed with "Couldn't read one of the images".

Before uploading, the app shrinks the photo. To find its size without loading it, Android's `BitmapFactory` has a bounds-only mode. It fills in width and height and returns null on purpose. My code treated that null as a missing file and stopped. I removed the check and wrote it down in my notes.

Six days later I wrote the same check in the Cloud viewer, which opens stored photos in full quality. It always fell back to a blurry 512-pixel preview. The files are encrypted, so I suspected the encryption until the emulator showed that the decrypted file was identical to the original, byte for byte. The fault was the check in the decoder again.

## Comments crashed the screen

On 14 August I also ran a review of the social side. It reported 18 faults, and 17 were confirmed.

The most serious one crashed the screen for a single post. When you comment, the app adds your comment to the list at once. The next page from the server contained it again, and the app added it a second time. The list is a `LazyColumn`, which needs a unique key per row and crashes on a duplicate. The app now remembers which comments are on screen and skips repeats.

Among the smaller faults, going back could show an old post or profile, and the comment box stayed active under a post that failed to open. Raw server error codes were visible. Signing out did not clear everything, late replies appeared after you had moved on, and an expired sign-in did not send you back to sign in.

In the same tests, an account without a social profile got a "not found" error with no way forward. The button to create a profile appeared only after a profile had loaded. The empty screen now has a "Create profile" button.

All of this was fixed within two hours of the compose screen's first version, and the social side shipped that afternoon.

## Actions that did nothing

On 29 October I found the third bug in the admin screens for organisations. Rooster has one shared action sheet, a panel that slides up with choices. It closes before it runs the choice you tapped, and everything inside it is removed.

On the People screen the follow-up dialogs were inside the sheet. Setting a title or a manager, handing over, pausing, removing and holding a person did nothing. In the team drive, "Upload a new version" read its file from the closed sheet.

The follow-up now belongs to the screen that opened the sheet. I checked all other places that use the sheet, and they were correct.

## Why they were found late

I keep the emulator off during long builds, because both compete for the same computer. Device checks come later in batches. Tapping each button once would have caught all three bugs.
