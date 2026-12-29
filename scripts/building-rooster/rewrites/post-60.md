Title: Keeping raw error text away from users
Hook: A Workspace screen printed the name of my server when the network failed. All failure messages now pass one filter that allows plain sentences.

On 16 November I opened My work, the Workspace screen with your tasks and requests, on a bad connection. It showed the error from Android's networking code, which says that a host could not be resolved and then names it. The host was my backend server.

People should not see that text, even when it is correct.

## It had happened before

On 15 October the Account page had shown "Unable to resolve host" in red, and it stayed there after the connection came back. I gave that page a status line with four states: Up to date, Syncing, Waiting for network, Couldn't sync. I did not look at other screens then.

In November I did, and found that the messenger was the only part with a filter for errors. Workspace translated the error codes it knew and printed the rest unchanged.

The sign-in screens had the same gap. On café or hotel Wi-Fi, a login page often answers instead of the server. The app expected data, received a web page, and showed an error with the name of a Java class.

## One filter for all messages

Every failure message now goes through a file called `ErrorWords`.

If the request never reached a server, the person sees one sentence: there is no connection, try again when you are back online. If the text is a code, a class name, a web address, JSON or a web page, the screen's own fallback sentence appears. Only text written as a plain sentence is shown as it is.

The filter lists what is allowed. A list of forbidden text would miss errors I have not seen yet. The message bar at the bottom runs the same filter again, in case a screen forgets it.

To recognise a network failure, the filter looks for certain words, and one of them is "ssl". The message bar also shows people's names, and "Russell" contains those letters. The filter matches each term only as a full word or phrase.

Rooster AI has a separate version. When one of its tools fails, the model needs the error code to decide what to do next. Codes stay in, and network errors become "no connection", because the model often repeats what it reads.

With the network off on the emulator, the Requests screen now says only that there is no connection.

## Debug builds too

I use debug builds on my own phone, and I had thought of anything in them as private. On 1 December I removed the debug sheet that listed diagnostics, because I use that phone as a normal user too. Help shows the normal version number. The internal build number appears only in the draft of a support email.

This makes some bugs harder to find on my own device. Before I merge a branch, I search it for code that passes an error's raw message to the screen.
