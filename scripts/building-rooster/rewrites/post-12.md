Title: Encrypted chat backups that survive a reinstall
Hook: A reinstall made every old message in Rooster unreadable. I built encrypted backups the same day and later moved them to a stronger key.

On 4 September I uninstalled Rooster from a physical Android phone, installed it again, signed in and tapped "set up encryption again". Every message in every chat read "This message can't be read on this device". Two weeks earlier I had made that reset button easy to find so people had a way out of broken sessions. Running it on a reinstall still left every chat blank.

## Why a reset cannot recover history

Nothing in the reset flow was broken. The app had no chat backup at all. Rooster keeps decrypted messages in an encrypted database on the phone and stores encryption keys in a private folder that Android never backs up. Keys stay off backups so they cannot be copied, which means uninstalling wipes both the messages and the keys together.

When the fresh install pulls history from the server, every stored message is still locked to the destroyed keys. The new keys on the phone open none of them. Sent messages are worse off: a phone does not seal outgoing messages to itself, so the only readable copy lived in the local database that uninstall just wiped. That is how Signal behaves without a backup.

## The first backup

I built the first phase of encrypted chat backup that same day, 4 September. The server must not be able to read backups, so I locked snapshots under the cloud master key. That was the one secret in the app that already survived a reinstall, either through a written recovery code or a secure transfer from another phone on the same account. Without a recovery code or another phone, the master key dies with the app because the server cannot recover it.

The backup carries confirmed, readable message rows and leaves out unsent or unopened messages. It also carries a narrow set of security records: media keys for old photos, flags that stop a chat downgrading to plaintext, and trust pins for contacts' keys. It never carries the phone's identity keys or conversation session records. Restoring those would clone a phone or put it out of step with its contacts.

The phone seals the snapshot under the master key and uploads it as a cloud file, outside the 200 MB allowance for chat attachments. At server schema version 41, the server stores only a pointer to that file. I also updated the server's cleanup job for stray uploads so it keeps backup files instead of deleting them after 24 hours. Manual backup and restore worked on a phone that day and shipped to testers in version 1.85.3 on 10 September. Automatic backups and mandatory recovery codes waited for phase 2.

## Moving off the six-character code

That first backup inherited a weak spot from the cloud drive. On 20 August I had shrunk the cloud drive's recovery code from 30 characters to 6 so people would keep it. Six characters give about 30 bits, which an attacker with the locked copy could crack offline.

In version 1.85.4 on 5 October I moved chat backups onto a separate history root key that no 6-character code had ever protected. The recovery phrase wraps it through Argon2id, a slow, memory-hard hashing function that makes offline guessing costly. The same release turned on automatic backups every 12 hours, kept the previous snapshot and stopped a backup from overwriting one it could not open.

## Fixing the backup screen and restore flow

On 16 October I rewrote the Chat backup screen because its text lagged behind the code. It promised that chats were "backed up automatically" and recoverable after losing every phone, right above a row showing "Not set" for the recovery phrase. With no phrase set, the screen now says that only a phone you already use can bring chats back.

Later updates restored the newest messages first in batches and ran restore automatically during reinstall setup. On 17 December backups switched to paged uploads with a size and percentage readout instead of an endless loading spinner.
