Title: Full-screen Compose dialogs and the gesture bar
Hook: Buttons in my dialogs were under the gesture bar while all insets read zero. The dialog's window had to be told to cover the full screen.

On 13 October, on an emulator with Android 16, the controls in three of Rooster's full-screen viewers were too low. The gesture bar covered part of the video player's seek bar, the photo viewer's save and share buttons, and the controls for cropping a profile photo. The code that adds space for the bar was running and reported a height of zero.

## The first fix, 31 July

The photo cropper had this problem before. I had assumed that a dialog does not receive the main screen's insets, the sizes of the areas covered by system bars. I set `decorFitsSystemWindows = false` and added at least 40 dp under the buttons. That fixed the cropper and explained nothing about the cause.

## Measuring the window

This time I used `adb shell dumpsys window windows`, which lists every window with its size, and `uiautomator dump`, which gives the position of every element.

The dialog's window still had `fitTypes=STATUS_BARS NAVIGATION_BARS`, which keeps it between the bars. It reached from pixel 63 to 2,337. Compose laid out its content for the full height of 2,399, so the content ran past the bottom of the window by about the height of the navigation bar.

The window did not touch the bars, so `navigationBarsPadding()` and `statusBarsPadding()` were both zero.

Apps that target Android 15 or later are drawn edge to edge. The rule covers activities only, and `decorFitsSystemWindows = false` does not change the fit types of a dialog's window.

## The helper

`FullScreenDialogWindow()` is now called first in every full-screen dialog. On Android 11 and later it gets the dialog's window through Compose and sets the fit types to zero. The window then covers the screen and the normal padding works. It also makes the bar icons light, because the viewers are black. The view-once viewer, the media editor and the link video player use it too.

## Inner pages

A similar problem exists in the app's main layout. Material 3's Scaffold calculates the bottom space from the height of its bottom bar. When the navigation bar is hidden, that height is 0 dp, and inner pages get no space at the bottom.

On 3 November the storage line and the New button on the Files page were on top of the gesture bar. The Settings pages had handled this themselves, and the Workspace pages had not. The part that hosts the Workspace pages now adds the height of the navigation bar for all of them. The Add contact button got the same change.

Adding the space in the main layout would have been simpler. It would also have cut off a chat's wallpaper above the gesture bar, where it should continue under the message box. So each inner page adds the space, with a helper that does not add it twice.
