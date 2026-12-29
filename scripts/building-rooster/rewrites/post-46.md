Title: How the For You feed in Rooster ranks posts
Hook: Each post gets a score from interest, engagement, age and novelty. The feed can explain every result, and a review found 14 faults on day one.

I built most of Rooster's For You feed on 17 August. The server takes a few hundred recent posts, gives each a score, and shows the highest first. The same person and the same posts always give the same order. If two scores are equal, the newer post wins.

Because nothing is random, I can trace every position back to a few numbers. The app uses this to show why a post is in your feed.

## The score

Each score multiplies four parts. The first is interest: how well the post's hashtags match the topics you spend time on. A logarithm limits this part, so a favourite topic lifts a post without filling the feed. It cannot go below zero.

The second is engagement, which is likes, comments and shares divided by views. A small account with a well-liked post can rank above a large one. Shares count more than comments, comments more than likes, and a logarithm limits this part as well.

The third is age, which lowers the score slowly over the days, so a strong post from last week can still appear.

The fourth is novelty: posts that few people have seen get a small bonus with a fixed maximum, so it does not grow with the number of users.

At the end the server checks the result for "not a number" and infinity, so one bad value cannot change the order of the others.

## The interest profile

The first version learned only from hashtags on posts you liked, saved or commented on. About twenty minutes later I replaced it with a table that keeps a score per topic.

Watching a post for four seconds or more adds 1 point to its topics, and a glance adds 0.4. Scrolling past adds nothing. A like adds 2, a save 3, a comment 3 and a share 4. Hashtags in your comments count too. I tested this with three simulated people: one only watched, one only searched, one commented. Each got a feed that matched their activity.

At first the scores only grew, so an old interest stayed on top. Now they lose half their value every 21 days. The server applies this decay when it reads or writes a score. That avoids a nightly job, which helps on a slow disk. Later that day I added a small penalty for scrolling past quickly, and a "Not interested" button that lowers a topic and hides the author from your next refresh.

## Mixing

One pool holds posts that match your interests, and the other holds popular recent posts on any topic. Each is ranked on its own, and they are mixed three to one. A page has at most two posts by one author and three on one topic.

I also tried a bonus for local posts and removed it after seven minutes, once I had read how other apps handle it. Location has its own Nearby screen and only decides between equal scores in the feed.

## The review

I then ran a review aimed at breaking the code and proving each fault, and it confirmed 14.

When you had seen all new posts, the feed showed old ones again and "load more" never ended. Seen posts now come after unseen ones, and loading stops when nothing unseen is left.

The list of seen posts is kept in Redis, a store in memory, and had no size limit. Redis is set to never delete data when it is full, so the list could have filled it. It now keeps the newest 2,000 posts.

Engagement was divided by the views from this feed only, and it now uses all views. A disliked topic could produce "not a number". Two related writes to Redis could split if the phone disconnected and leave a record that never expired, so they are now sent together.

## Later corrections

The feed shows short reasons such as "Because you like #football", "Popular now" or "New and worth a look". For You was the default from its first day.

In November I found that the interest table stored whole numbers only. Every 0.4 for a glance had been lost since August. On 16 December I found that the newer post screens never reported how much of a video was watched, although the ranking had supported it since August. For videos, the feed had used time on screen only.
