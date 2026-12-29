Title: Booting an Android emulator reliably on a small PC
Hook: Power cuts, Vulkan and old snapshots kept breaking my only emulator. These are the boot options I use now and the fault behind each one.

My Windows computer could run one Android emulator at a time, and it was the only test phone I had there. Over a few months it failed in many ways, and several looked like bugs in Rooster.

## Power cuts

On 23 October the emulator would not start after a power cut. Android's system process crashed in a loop while reading its permission settings, with "read failed: EIO". The data partition was damaged.

I used an image with the Play Store, because I test notifications. Play Store images do not allow root access, so I could not repair the file. The only option was `-wipe-data`, which resets the phone. It signs out the test account and deletes its encryption keys and history. Power cuts cost me several test accounts' keys.

A wiped emulator also stays on the account's device list. On 17 November I reinstalled the app on a phone, and it asked for my recovery phrase instead of my password, because an emulator that had not run for weeks was still listed as a device that could approve me. Since that afternoon only a device seen in the last week counts.

## Crash on boot, exit code 139

The emulator's log had the line "Failed to unbox VkDevice" right after Google's Rive Android Runtime started. Rive draws animations and had come with a Play Store update. It uses Vulkan, a graphics API, and SwiftShader, the emulator's software renderer, could not handle the request. The option `-feature -Vulkan` turns Vulkan off.

## Black screenshots

Screenshots were completely black because the emulator used the computer's graphics driver. `-gpu swiftshader_indirect` draws in software and fixed it. `-gpu host` and `-memory 6144` both crashed on that machine with code 139.

## DNS timeouts

The emulator's own DNS often timed out, so I pass two public DNS servers with `-dns-server`.

## Old snapshots

The emulator saves a snapshot when it closes and loads it on the next boot. Once it loaded an old one, which brought back an earlier app version, sign-in and keys. `-no-snapshot-save` only stops it from saving a new snapshot, so every boot also needs `-no-snapshot-load`.

## Full storage

The app could not be installed with about 250 MB free. `pm uninstall-system-updates` on the Google apps freed about 700 MB.

## The first minutes after boot

For three to five minutes after a start the emulator is overloaded. The load average is above 100 and kswapd, the kernel's swap process, moves memory to disk all the time. If the app stops responding in that period, Android reports an ANR, an Application Not Responding error. You can recognise this case: 0 percent of the time was spent in the app's own code, and there are thousands of major page faults. I had reported several of these as app bugs.

## The command line

I start every emulator with `-no-snapshot-load -no-snapshot-save -gpu swiftshader_indirect -feature -Vulkan` and the DNS servers, write its output to a log file, and wait a few minutes.

Software rendering is slower, and with one emulator I cannot test two devices at the same time. The false ANR reports have stopped.
