Title: Starting the iPhone port with Kotlin Multiplatform
Hook: My 4 December plan allowed 5 to 6 months for a first version. The main shared code compiled for iPhone one day later.

Rooster is an Android app built with Jetpack Compose, which draws its screens on Android only. It also uses many Android features directly: notifications, contacts, the camera, calls and encrypted storage. I had been working on Windows, and iPhone apps need Xcode, which runs on a Mac.

## The plan

I wrote the plan on 4 December, against version 1.96.0. Kotlin Multiplatform lets the same Kotlin code run on Android and iPhone, and Compose Multiplatform draws the screens on both. Swift stays for the parts iOS requires it for: calls, decrypting notifications, camera and media, screen sharing and the built-in browser.

Two files blocked the messenger. The main view model was over ten thousand lines long and used about 60 Android features. The repository, which loads and stores messages, had another six thousand.

I estimated 5 to 6 months for a first version with messenger, calls and assistant, and 8 to 11 months to match Android. I also noted that the first phase would show the real pace.

## Keeping Android unchanged

People use the Android app every day, so it had to stay the same during the work.

The plan named Ktor, the usual shared library for web requests. It would have changed how each Android request is built, so I wrote a small interface called `HttpTransport` instead. Android passes requests to OkHttp as before, and the iPhone uses Apple's NSURLSession. The Android requests are identical, byte for byte.

The plan also listed 25 assistant files that needed no changes. Most of them used org.json, which is part of Android and missing on iOS. I wrote a replacement in shared Kotlin, KJson. It matches org.json's quirks: key order, escaped slashes, and whole decimals written without ".0". A test runs both side by side and fails on any difference.

I checked web address encoding, line splitting and the cryptography in the same way. The cryptography also has to match the published results in the standards.

Compose Multiplatform is fixed at version 1.7.3, because its Android half is the Compose version the app already used.

## The first week

I moved the code one package at a time. Each step passed the local checks and could be released to the Play Store. There was no separate branch for the port.

By the end of 5 December the network layer, the realtime socket, the settings storage, much of the encryption and the store for Signal's keys were in the shared module. The two large files moved across as well. That evening the main view model compiled for both iPhone targets.

## The first build in Xcode

Much of the Swift code had been written without compiling it. I expected Xcode on 11 December and had it on the 6th.

The first full build for the iPhone simulator showed six problems. Kotlin's names `YES` and `NO` clash with Objective-C, and several Signal names clashed with my own.

In the afternoon the shared tests ran on the simulator for the first time and crashed with signal 11, a memory fault. The key store logged a warning through a C function that could not handle it. I now build the text in Kotlin first.

The estimate may still be right for the rest. Calls on the iPhone had not been started at that point, and compiling says little about how reliable a messenger is.
