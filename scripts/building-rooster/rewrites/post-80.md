Title: Edge-to-edge and the keyboard in Jetpack Compose
Hook: The chat input jumped to the top of the screen because the window and the padding both moved it. adjustResize and one inset fixed it.

In mid-July a friend tested Rooster on a real phone and told me that the chat input "floats all the way to the top and stays there even while typing".

## The cause

I had turned on edge-to-edge with `enableEdgeToEdge()`. The app then draws behind the status and navigation bars and has to keep its controls clear of them. Android provides insets for that, the sizes of the areas covered by the bars or the keyboard. In Compose, `Modifier.imePadding()` adds space as high as the keyboard.

I had not set `android:windowSoftInputMode` in the manifest. By default Android moves the entire window up when the keyboard opens. `imePadding()` then moved the input up by the same height again.

## The fix, 17 July

The activity now uses `adjustResize`, which stops the window from moving. With edge-to-edge the window does not resize either, so `imePadding()` is the only thing that moves the input.

Scaffold, the standard Compose layout, gives its content padding for the top and bottom bars. The content now applies it and marks it as used with `consumeWindowInsets`. Without that, there is an empty strip above the keyboard.

The bottom bar has its own `imePadding()` and hides the navigation bar while the keyboard is open. It sits beside the content in the Scaffold, so the consumed insets do not reach it.

My friend had also reported broken emoji. The emoji were fine, but the panel could not be reached in the broken layout.

## The same problem in other places

Screens with a WebView, an embedded web page, had relied on the moving window and needed their own `imePadding()`.

On 31 July the chat input was under the system's navigation bar when the keyboard was closed. I had hidden the app's own bottom bar inside chats, which had previously kept the input clear. The input now uses the larger of two insets, the keyboard and the navigation bar.

On 2 November the tab bar began to float over the content, and the screen stopped adding space for the keyboard. The chat still expected that space. On 12 November I fixed an input that rose slowly and ended up under the keyboard when switching back from the emoji panel.

## Testing on an emulator

With `hw.keyboard` switched on, the emulator assumes a physical keyboard. Gboard then shows only a small floating toolbar and reports an inset of zero, so nothing moves. Switch it off to test this. In late November the floating keyboard also left the sticker panel with no height.

The current setup is `adjustResize` on the activity, one place that consumes the Scaffold's padding, and separate padding for each bottom bar and WebView.
