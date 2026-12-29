Title: What Rooster does when a contact's key changes
Hook: When a contact reinstalled, you could not message them until you tapped "Accept anyway". The app now accepts the new key and can show a notice.

On 1 September I reset encryption on a test phone. My contact on a second phone was blocked from sending me anything until they tapped "Accept anyway". I had built that Signal-style safety-number block four weeks earlier, and hitting it live showed how much friction it added to an ordinary reset.

## How pinning and security codes were built

Rooster uses trust on first use for each contact's long-term account key. The first time your phone sees a contact's key, it pins it. Any later change looks suspicious because a reinstall and an impersonation look identical to the receiving app.

In early August, a changed key stopped messages with a permanent "Not sent" status and no way to accept the new key. On 6 August I added a banner that named the contact, explained that a reinstall and an impersonation look the same, and offered to accept. Later on 6 August I added a 60-digit security code computed from both account keys. I used digits so letters like b, p and d are not confused when read aloud on a voice call. Code comparison came first, and "Accept anyway" sat beside it.

## Never block, always notify

On 1 September I weighed three choices: keep blocking, auto-accept changes only for unverified contacts, or never block and notify. I chose never block and notify.

When a contact's account key changes, the app now re-pins the new key on its own, keeps sending and shows a dismissible notice once. It also clears any old "verified" mark for that contact because the earlier comparison no longer applies. Auto re-pinning favours ease over strictness by default, while strict code comparison stays one menu away.

I asked myself whether the server could fix changed keys for everyone, and ruled it out. The server only relays public keys while each phone checks for mismatches on its own. Moving trust to the server would reduce end-to-end encryption to transport encryption and let a compromised server swap keys in the middle, a man-in-the-middle attack.

## Missing keys are not changed keys

The code keeps a changed key separate from a missing key. Keys do not un-publish themselves, so a blank reply from the directory means the server is withholding a key, and the app still refuses to send. Only a present, different key gets re-pinned. Treating blank and changed keys alike would push the app toward sending without encryption.

Later on 1 September I matched WhatsApp's display. The red top banner went away, replaced by a line inside the chat that reads "Your security code with [name] changed". That line sits behind an off-by-default setting and uses its own message type, so it never shows as a chat-list preview or counts as unread. It reached testers in version 1.85.3 on 10 September.

## Stricter rules for your own account

In version 1.85.4 on 5 October each phone also began pinning its own account key. If a new key appears in the directory for your own account, the app waits for you to confirm a reset so a server cannot slip in a device unnoticed. Contacts get the low-friction notice, whereas your own account stays strict because you always know if you reset it.

When I made the recovery phrase optional in November, contacts saw the same security-code line whenever someone set up again with a password. When I swapped the encryption library in December, I kept the original account-key format so every 60-digit security code stayed unchanged.
