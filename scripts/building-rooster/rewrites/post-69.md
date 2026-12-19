Hook: I wanted an iPhone app, I had a large Android codebase, and the machine I'd been building on ran Windows with no Xcode. So I wrote a plan that assumed half a year, and then watched the first week ignore it.

I'd hoped for a while that Jetpack, the set of Android libraries the app is built on, would carry me to the iPhone more or less for free. It doesn't. Jetpack Compose, the part that draws every screen, is Android-only, and the app was wired deep into Android itself, from its notifications and contacts to its camera, calls and encrypted storage. On top of that, the machine I'd been building on ran Windows, and you can't build an iPhone app without Xcode, which only runs on a Mac.

## A plan written for half a year

So on 4 December I wrote the plan down properly, against version 1.96.0. At that point the app was about 228,000 lines of Kotlin, the language I write Android code in, spread over 780 files. The route I chose was Kotlin Multiplatform, which lets the same Kotlin code run on both Android and iPhone, with Compose Multiplatform drawing the screens on both. Native Swift, Apple's own language, would be kept only where iOS insists on it, which meant calls, decrypting notifications, the camera and media, screen sharing and the built-in browser.

Two files stood in the way of everything else in the messenger. The main view model, which is the layer that holds a screen's state and decides what happens when you tap things, was over ten thousand lines long and touched about 60 Android features directly. The repository, the layer that fetches and stores messages, was another six thousand. Neither could move to shared code until every Android call had been taken out of it.

I was honest in the plan about time, or at least I tried to be. It estimated 5 to 6 months to a first iPhone release covering the messenger, calls and the assistant, and 8 to 11 months to full parity with Android. Underneath it I wrote that these were planning estimates and that the first phase would show the real pace.

## Android must not move

The rule that shaped every decision was that the Android app must not change while all this happened, because real people were using it every day. That ruled out the obvious shortcut for networking. Ktor is the usual shared library for making web requests in Kotlin Multiplatform, and the plan named it, but adding it would have changed how every Android request was built. So instead I wrote a thin interface called `HttpTransport`, which on Android hands the request to OkHttp, the library the app already used, and on iPhone hands it to Apple's own NSURLSession. Android's requests stayed byte for byte identical, and no new library entered the Android build.

The plan also got one thing wrong within hours. It had counted 25 "pure" files in the assistant's code that could move across untouched, but most of them used org.json, a small library for reading and writing JSON, the text format apps use to send data to servers. Android has it built in and iOS doesn't. So I wrote KJson, a rewrite in shared Kotlin that copies org.json's exact quirks, such as keeping keys in the order they were added, writing a forward slash as an escaped slash, and printing a whole-number decimal without a trailing ".0". Then I wrote a parity test, which runs KJson and the real org.json side by side on my computer and fails if they ever disagree, so the iPhone's behaviour was tested before I'd even opened Xcode.

That parity trick became the method for everything. Web address encoding, the way text gets split into lines, and all the cryptography were checked the same way. The crypto was held to the published answers in the official standards documents, so both phones had to produce exactly the expected bytes. I also pinned Compose Multiplatform at version 1.7.3, because its Android half is the very same Compose the app already used, so the list of libraries Android actually shipped was identical before and after.

## Boring, and faster than the plan

The method itself was deliberately boring. Code moved into the shared module one package at a time, in small steps that each passed my local checks and could ship to the Play Store as normal, with no long-lived migration branch and no freeze on Android work.

As it turned out, boring was fast. By the end of 5 December the network layer, the realtime socket, settings storage, much of the encryption and the Signal protocol store, which keeps the keys for end-to-end encrypted chats, had all moved. So had the two blocking files. That evening the main view model compiled for both iPhone targets, a little over a day after a plan that had treated splitting it as the first big obstacle.

## The first real build

The catch was that a lot of the iPhone side existed only on paper. A large amount of Swift had been written against the libraries' source code without ever being compiled. The plan noted that Xcode would arrive on 11 December, so until then the iPhone's crypto and Signal store were untested on any Apple device.

Xcode actually arrived sooner than that. On 6 December I did the first full Xcode build for the iPhone simulator, Apple's pretend iPhone that runs on a Mac, and it found six problems that compiling the Kotlin alone never could. One was that Kotlin's names `YES` and `NO` collided with built-in Objective-C words, another that several Signal names clashed with my shared ones.

That afternoon the shared tests ran on the simulator for the first time and promptly crashed with signal 11, a segmentation fault, the same kind of native crash that had haunted the Android app's database months earlier. This time the cause was mundane. The first warning the protocol store tried to log went through a C logging function in a way it couldn't handle, and once I built the line in Kotlin first, the crash disappeared.

Looking back, the estimate in the plan may still turn out right for the parts that matter most, since a messenger that compiles isn't the same as one people can rely on, and calls on the iPhone hadn't been started. But the first week showed me the real pace, which is what the plan said it would do, and it began with a crash on a pretend iPhone and a single log line that a C function couldn't read.
