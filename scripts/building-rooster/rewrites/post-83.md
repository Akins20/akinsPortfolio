Hook: The save and share buttons in my photo viewer kept sliding under the phone's gesture bar, and the code meant to keep them clear insisted there was nothing to avoid. I had already fixed it once in July, and that fix was built on a wrong idea.

On 13 October, on an emulator running Android 16, I noticed that three of the app's black, full-screen viewers all had the same flaw. The video player's seek bar was cut off by the gesture handle, the little pill at the bottom of the screen you swipe to go home. The photo viewer's save and share buttons sat underneath it, and so did the controls of the avatar cropper, the tool you use to frame a new profile photo. The strangest part was that the code meant to keep things clear of the bars was running perfectly and reporting that there was nothing to keep clear of.

## The July fix that only looked like one

The avatar cropper had actually been here before. On 31 July I'd fixed a whole family of buttons sitting under the navigation bar, and the cropper's Cancel and Use photo buttons were among them, completely unreachable. My explanation at the time was that a dialog window doesn't receive the main screen's insets at all, insets being Android's measurements of how much of each edge is covered by the status bar, the navigation bar or the keyboard. So I switched on a setting called `decorFitsSystemWindows = false` and, to be safe, forced a gap of at least 40 dp under the buttons regardless. A dp is Android's unit of on-screen size, which stays the same physical size on any phone. A control you can't press felt worse than one with too much space under it.

That got the cropper working, but it didn't explain anything, and by October it was clear the problem was bigger than one screen. The video player and photo viewer had no floor of their own, and their controls were sinking under the gesture bar exactly as the cropper's had.

## Reading the window's own measurements

This time I asked Android what it thought was going on, using `adb shell dumpsys window windows`, a command that prints every window on the phone with its size and rules. Adb is the tool that lets a computer talk to an Android device. I also used `uiautomator dump`, which reports where every element on screen actually sits. The answer was right there in the dialog's entry.

My viewers were Compose dialogs, Compose being Google's toolkit for describing screens in code, and I'd told each one not to use the standard dialog width and not to fit itself inside the system bars. Even so, the window Android created still carried `fitTypes=STATUS_BARS NAVIGATION_BARS`, which means "keep this window inside the status bar and the navigation bar". Its measured frame ran from 63 pixels down to 2,337, while Compose, believing it had the whole screen, laid out content for the full 2,399 pixels of height. So the content overflowed the bottom of its own window by about the height of the navigation bar.

That also explained the zero insets. Since the window itself had been shrunk to sit between the bars, it wasn't touching either of them, so as far as it was concerned the bars were nowhere near it. The helpers that add space for those bars, `navigationBarsPadding()` and `statusBarsPadding()`, both read zero and added nothing. Meanwhile the content hung off the edge of a window it thought was full-screen.

The root cause was a mismatch. Since apps targeting Android 15 and later are drawn edge to edge by force, meaning right behind the bars, the main activity was edge to edge. Dialog windows aren't covered by that rule, though, and `decorFitsSystemWindows = false` on its own doesn't change a window's fit types. My July explanation had been half right, because the insets did read zero, but the reason was the window's shape, not that dialogs are cut off from insets altogether.

## A helper that goes first

The fix that day was a small helper called `FullScreenDialogWindow()`, which every full-screen dialog calls before anything else. On Android 11 and later it reaches the dialog's real window through Compose's dialog provider and sets its fit types to zero, so the window genuinely covers the whole screen. Once it does, the existing inset padding works as designed. It also switches the bar icons to light, since all three viewers are black. It has since spread to other full-screen surfaces, including the view-once viewer, the media editor and the link video player.

## The other half of the same problem

That said, there's a related trap that I've decided to keep on purpose. The app's main shell uses Material 3's Scaffold, the standard layout with slots for a top bar, a bottom bar and the content. The Scaffold decides how much bottom space to give the content from the measured height of whatever is in the bottom bar slot. That slot always holds a thin gesture strip, which measures 0 dp whenever the navigation bar is hidden. So every inner page that isn't one of the main tabs gets no bottom padding from the shell at all.

On 3 November I spotted the consequence on the Files page, where the storage line and the New button were sitting right on top of the gesture bar. Settings pages already cleared it themselves, but the Workspace pages never had, so the page host for Workspace now pads its content by the navigation bar's height, which fixed Files, Pages, People and the rest in one go. The Add contact button needed the same lift.

I could have made the shell add the bottom inset for everyone, and it would have been simpler. But it would also have stopped a chat's wallpaper above the gesture bar, when the whole point is for the wallpaper to run underneath the floating message box. So the shell deliberately adds nothing, and every inner page clears the gesture bar itself, with a helper that knows when the space has already been taken care of, so nested pages don't double the gap.

Looking back, edge to edge was never a single switch I could flip on the activity and forget. It's more like a small tax that every new screen pays, and the price is remembering to pay it. The photo viewer's save and share buttons now sit clear of the gesture handle, held there by one line at the top of the dialog rather than a guess about how tall the bar might be.
