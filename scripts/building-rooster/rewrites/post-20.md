Title: Why the AI guest missed calls and spoke uninvited
Hook: For two weeks the AI could not join a call. Later a second person could not hear it, and it answered when nobody had asked.

On 4 December I checked 14 days of server logs for Rooster's in-call AI guest, the assistant you invite into a call between people. Not one guest session had opened in two weeks, even though the join button sat on the call screen. Between 6 November and 18 December, four bugs kept the guest from joining, cut off the second caller or let it interrupt human chatter.

## Two join failures

I built the AI guest on 6 November on Google's live voice model with proactive audio always on. I told it to stay quiet unless someone spoke to it by name or asked it something directly. It was meant to answer briefly and stop.

The first breakage landed on 17 November from unrelated chat work. At the start of each live session, the phone sends the list of tools the AI may use. My server checked that list all or nothing. One newly added tool failed that check, so every live session, direct calls and peer guests alike, was refused before reaching Google. That same day I also fixed speech-to-text near misses like "Ruster" and "Roosta" that failed to wake the assistant.

The 4 December logs caught the second failure. Tapping "Bring in" closed the menu before asking the caller for consent. The code waiting for that answer lived inside the closed menu, so the caller's yes went nowhere and no session opened. I moved those waits onto a scope that outlived the menu.

## Two faults with real people on a call

Two bugs remained on 14 December and only showed up with real people on a call.

First, when the caller invited the AI, their phone told everyone else at once. Other phones asked my server for listen sockets while the caller's session to Google still needed 200 milliseconds or more to open. The server answered with HTTP 404. The second phone read that 404 as the AI leaving, cleared its AI banner and dropped the "may it hear me?" consent prompt. The caller saw a working AI while the second caller never heard it and was never mixed into its input. I changed the server to wait up to 15 seconds for the guest before returning 404, with a test around it. Because it was a server fix, it reached existing installs with no app update.

Second, human chatter still drew uninvited replies because prompting alone could not hold proactive audio back, even though my test probe had stayed quiet. I added a server-side trigger gate that lets an answer through in two cases. Either someone spoke the AI's name, or the AI had spoken within the last 12 seconds so follow-ups do not need its name again. Name matching checks for the name at the start of a sentence, after hey, hi, ok, oi, yo or hello, inside commas, or on its own, plus common mishearings.

{{screenshot}}

Any reply the gate cannot judge waits 1.5 seconds in case transcripts run late, then drops before reaching phones. A name spoken during that wait counts only for the next reply. I moved name recognition into shared code so calls match chat rules, and added a server switch to turn the gate off without a deploy. Dropping replies at the gate does not save money because Google bills before the reply arrives. Waiting to judge before speaking would make the AI feel slow.

## Switching the guest off

The 14 December gate shipped without a live paid test on two phones to confirm peer audio and ignored chatter. On 18 December I moved the active-AI badge off the other caller's face. Ten minutes later I switched the in-call guest off with one flag. That put the end-to-end line back on peer calls and left direct AI calls untouched.
