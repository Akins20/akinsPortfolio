Title: Moving uploads to object storage without losing videos
Hook: A 30-second storage restart would have deleted every queued video. The worker now separates a missing file from storage it cannot reach.

On 13 August I added photo and video uploads to Rooster's social features. Photos are resized to three sizes. Videos arrive in chunks so an upload can resume after a lost connection. A worker then converts them with ffmpeg, a command-line video tool. All files were on the server's own disk.

An hour later I wanted to be able to run the video worker on a second machine. That was not possible while uploads, delivery and conversion shared one disk.

## A storage interface

I put an interface between the code and the disk with five operations: save from memory, save a file, fetch an object into a file, send an object to a phone, and delete one. Each object has a name made of its owner, its id and its size.

Behind it, one version uses the local disk and needs no setup, and the other uses S3, the protocol most object storage understands.

I run MinIO, a free S3-compatible server, on disk space I already rent. It accepts connections only from its own machine, and the app's account can reach only the app's storage area. Phones get signed links that expire. By mid-afternoon the existing files were copied and nothing permanent was left on the local disk.

## The fault in the video worker

A review the next morning found that the worker treated every storage error as final. If MinIO restarted, which takes about 30 seconds, while videos were waiting, the worker would mark each job as failed, delete its files and give back the storage allowance. All queued uploads would have been lost.

The storage code now returns a special error that means the object does not exist. Only then does the job fail. After any other error the job goes back into the queue and waits a minute. The attempt is not counted.

A second fault was in the same place. When a job took too long, another worker could take it over and delete a video that was already published. A worker that takes over a job now checks the video first and leaves a published one alone.

To test it, I stopped MinIO right after an upload and watched the job go back to the queue in the log. After I started MinIO again, the video was published.

## Wrong 404s kept for a day

When a phone asked for a photo and storage did not answer, the server could reply 404, "does not exist". The reply also carried cache headers that allowed phones to keep it for a day. A short outage could make a photo look deleted until the next day.

Only a missing object returns 404 now. Other errors return 503, "try again later", and error replies have no cache headers. I stopped MinIO during a test and saw a working photo return 503 and recover once storage was back.

Seeking to a point in a video still works too, because the server can send part of a file.

## The disk

The machine has a spinning disk. It reads long files at around 160 MB a second, but each seek to another part of the disk takes about 3.4 milliseconds. The database and MinIO both read in small pieces all day. If I split them onto separate machines, the data should move to NVMe solid-state drives.
