Title: Keeping budget alerts in order with one goroutine
Hook: My AI budget alerts for 80 and 100 percent could arrive in the wrong order. A queue with one sender fixed it the same afternoon.

On 2 November I built a spend meter for Rooster's AI features. A week earlier the prepaid credits for Google's Gemini models had run out and nothing told me. I noticed only because statuses were no longer being checked, and that check uses the same AI.

## What the meter does

Each reply from Google includes the number of tokens used. The meter multiplies them by the model's list price and adds the cost to the day's total. The budget is 5 US dollars a day. When it is spent, nothing more goes to Google until midnight UTC, and people's scheduled routines wait.

I get two alerts, at 80 and at 100 percent, each by email and as a phone notification.

## The bug

Each alert was sent in its own goroutine, a background task in Go, so a slow mail server would not hold up the request. Goroutines run side by side, and nothing guarantees which one finishes first.

That meant the 100 percent alert could arrive before the 80 percent one. Read in that order, the emails say that spending hit the limit and then went back to 80 percent.

Running the full test suite showed the timing problem. The meter had gone in at five to one, and the fix followed about an hour and a half later. No wrong pair of alerts had reached me by then.

## The fix

The day's ledger now has one sender goroutine and a queue with room for eight alerts. Alerts are sent in the order they were added, and the queue closes together with the ledger.

If the queue is full, the meter writes a line to the server log and drops the alert. The alert is created while someone waits for an AI reply, and that person should not wait for my email.

## Repeats and budget changes

Each alert is sent once a day. The server remembers this across restarts, so a restart does not send it again.

Since 13 November I have been able to change the budget while the server is running, and the alerts are recalculated for the new amount. With a higher budget, the 80 percent alert can fire again. If the new budget is below what has been spent, AI calls stop at once.
