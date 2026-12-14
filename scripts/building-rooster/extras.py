# Additions for the ten "start here" posts: a plain-language explainer for
# non-technical readers and a one-line takeaway. Everything here restates what
# the post itself says; no new facts, dates or numbers.

EXTRAS = {
    1: ("Rooster started as a small chatbot and grew, step by step, into a full messaging app with calls, a social feed and team spaces. The trick was never starting from scratch: each new feature was built on the parts of the one before.",
        "Speed came from reuse, not from rushing."),
    2: ("There were two ways to build an AI helper: let it take over the other apps on your phone, or build the features myself and only talk to other services through their official doors. The first is flashy but breaks rules and fails too often to trust, so I chose the second.",
        "Build what you can control, and only connect to others through the front door."),
    7: ("The app was crashing far more than my crash reports showed, because the crash happened deep below the layer my reporting tool could see. Once I read the phone’s low-level crash log, the cause turned out to be a bug in an outside library, fixed by updating it.",
        "When the dashboard and your users disagree, believe the users and look lower."),
    8: ("Encrypted messages kept becoming unreadable, and it looked like a problem with the encryption itself. It wasn’t: when people signed out or reinstalled, their old phone was never properly retired, so messages kept being locked for devices that no longer existed.",
        "Most ‘crypto’ bugs are really about the lifecycle of devices and keys."),
    14: ("When someone’s security key changes, many apps block you from messaging them until you confirm it. Rooster quietly accepts the new key and shows a small optional note instead, and it never lets the server decide whose key to trust.",
         "Make the safe path smooth, and keep the trust decision on the person’s own phone."),
    27: ("AI services charge less for text they have seen before, but only if the start of each request stays exactly the same. Rooster was changing a few lines at the very top of every request, so it kept paying full price. Moving those lines to the end fixed it.",
         "Keep the beginning of an AI request stable, and change only the end."),
    36: ("The server slowed to a crawl under load even though it had plenty of power. One small task, run on every request, rewrote a whole file each time, so everyone had to queue behind it. Saving those small changes once a second instead made it hundreds of times faster.",
         "Before buying a bigger server, find the one thing every request waits for."),
    46: ("The ‘For You’ feed decides what to show from what each person actually does, such as watching, liking and sharing, without any randomness. Before launch, a deliberately hostile review hunted for ways it could break, and found fourteen problems that were fixed first.",
         "Have something try to break your work before your users do."),
    72: ("Plenty of people were signing up, but almost none stayed. Paying for more downloads would have been wasted money, so the first job was making sure each new person lands in a chat with people they know.",
         "Fix why people leave before paying to bring more of them in."),
    82: ("I built two safety features that judged what people say and send, then removed them the same day. They clashed with how the app’s community actually talks. Protecting people from scams stays; policing their words does not.",
         "Some working features are worth deleting when they cut against what the product stands for."),
}
