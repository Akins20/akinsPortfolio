Hook: In my tests the AI on a call behaved itself. In real calls a second person could neither hear it nor be heard by it, and it kept answering people who were only talking to each other.

The number that finally made me look properly was zero. On 4 December I went through fourteen days of server logs for the AI guest, the version of the AI you can invite into a call between people, and found that it had not joined a single call in all that time. Not one guest session had opened, even though the button to bring it in was right there on the call screen.

It wasn't the first time the feature had been broken without me seeing it, and the faults kept getting more interesting. So this is the story of an AI that spent most of its first six weeks either unable to arrive or unable to keep quiet.

## Six weeks of not arriving

I built the guest on 6 November, using a version of Google's live voice model whose proactive audio is always on, meaning the model decides for itself when it has something to say. To keep that in check I gave it an instruction to stay silent unless someone spoke to it by name or asked it something directly, and then to answer briefly and go quiet again.

The first breakage came on 17 November, and it had nothing to do with calls. Whenever a live session starts, the phone sends along the list of tools the AI is allowed to use, and my server checked that whole list as all or nothing. One of the many tools I had added since live calls were built no longer passed that check, so every live session, a direct call with the AI and the AI as a guest alike, was being refused before it ever reached Google. On the same day I fixed a smaller embarrassment, which was that saying the AI's name with a near miss like "Ruster" or "Roosta", the way speech-to-text often spells it, got no answer at all.

The second breakage was the one the logs exposed on 4 December. Tapping "Bring in" closed its menu first and only then asked the caller for consent, but the code waiting for that answer belonged to the menu that had just closed. So the caller's yes landed nowhere, and the AI never came. I moved those waits onto something that outlives the menu, and that should have been the end of it.

## A second person who wasn't there

It wasn't, and by 14 December I had two faults left, both of which showed up only with real people on a call.

The first was a race, which is when two things happen at once and the result depends on which one finishes first. When the caller brought the AI in, their phone told everyone else straight away, and the other phones immediately asked my server to start playing them the AI's voice. The caller's own connection to Google was still being set up at that point, which takes roughly 200 milliseconds or more, so the server had no AI to offer yet and answered with a 404, the web's standard "nothing here" reply.

That refusal did more damage than it looked. The other phone took the 404 as a sign the AI had gone, reset its screen to say there was no AI on the call, and with that the question "may it hear me?" disappeared. So the second person never heard the AI and was never mixed into what it heard, while the caller could see it working perfectly. The fix was to make the server wait up to 15 seconds for the guest to appear before saying no, with a test around it so it can't come back. Because it was a server change, it reached phones already installed without a new release.

## An AI that joined in uninvited

The second fault was the opposite problem. Two people would be chatting, and the AI would answer as if one of them had spoken to it, because leaving the decision to the model's own judgement wasn't enough in a real conversation. My test probe had shown it staying silent, which was wrong, and that false reassurance had hidden the problem from me until people used it.

So I added a gate on the server that lets the AI's answers through in only two cases. Either someone named it, or it had spoken recently. Naming means its name at the start of a sentence, after a word like hey, hi, ok, oi, yo or hello, set off by commas, or on its own, plus the common mishearings. Recently means within 12 seconds of the AI last speaking, so you can answer it back without saying its name every time.

{{screenshot}}

Any answer the gate can't decide on is held for 1.5 seconds, in case the transcript of what someone said is running late, and then dropped before it reaches a phone. A name spoken while an answer is being held only counts for the next answer, so nobody can accidentally wave through a reply that was already on its way. I also moved the code that recognises the name into a shared place, so calls follow exactly the same rule the chat already uses for replying to the AI, which keeps it feeling like one assistant rather than two. There's a server-only switch that turns the whole gate off without a deploy, in case it starts holding back answers it shouldn't.

## Paying for answers nobody hears

To be honest about the cost, the gate doesn't save money. By the time an answer reaches it, Google has already produced it and already billed for it, so a dropped answer is paid for in tokens all the same. The only way to avoid that would have been to hold every answer long enough to judge it before letting the model speak, and that would have made the AI feel slow in exactly the moments it's meant to feel quick.

The gate went live on 14 December, and it still hadn't been checked with two real phones on paid live minutes. The test I wrote down was simple: a second person should see and hear the AI and be heard by it after saying yes, and ordinary chatter without its name should draw no reply.

That test hasn't been run. On 18 December I moved the small mark that shows the AI is on a call, because it had been sitting on top of the other person's face, and ten minutes later I switched the AI in calls off for now, interface and all. One value in the code hides every trace of it, the end-to-end line returns to the place the AI's line had taken, and calling the AI directly carries on untouched.
