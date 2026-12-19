---
title: "System Design: Start Beginner"
description: "Most engineers can draw a Twitter architecture diagram. Ask them to design the schema for posts, likes, and reactions, they freeze. Here's the right order to learn system design."
date: "May 15, 2026"
readTime: "17 min read"
tags: ["engineering"]
---

Did you ever think about how a system handles 1 million users? Most engineers jump straight to "design Twitter for 1B users" before understanding what a primary key is. That's the wrong starting point, and it's the reason so many system design conversations collapse into buzzwords: sharding, caching, queues, thrown around without anyone agreeing on what problem they're solving.

This post follows one order, start to finish: Requirements, Core Entities, API, Data Flow, High Level Design, then Deep Dives. One running example carries the whole thing: a small social app where people post photos, like posts, and message each other.

---

**TL;DR**, if you're in a hurry:
- Start from requirements (functional + non-functional), not infrastructure
- Define the core entities and the API before touching any infrastructure
- Trace the data flow for one real action end to end, then build the pieces it needs
- Stateless servers + a shared cache layer (Redis) is the foundation of scalable architecture

---

## Requirements

Before you draw a single box, write down two lists.

### Functional Requirements

What the product actually does. For our social app, that's three verbs: post, like, message. Keep this list short. A common mistake is trying to spec the entire feature roadmap up front. Stay targeted on the two or three actions that define the product, and let everything else come later.

```
POST /photos    → user uploads a photo with a caption
POST /likes     → user likes a post
POST /messages  → user sends a direct message
```

### Non-functional Requirements

The quality bar underneath those verbs. Four matter most here:

- **Reliability**: every request works, every time, not "usually." A like that silently fails is worse than no like button at all.
- **Scalability**: the app has to keep working as usage goes from a thousand users to millions. Whatever you build has to survive its own success.
- **Latency**: how fast one request has to feel. Take `POST /likes`. If one call takes 50ms from request to response, that's its latency.
- **Throughput**: how much load the system handles at once. If the server handles 200 of those `POST /likes` calls every second, that's its throughput: 200 RPS (requests per second). QPS and TPS mean the same thing, just counting database queries or transactions instead of raw HTTP calls.

Latency and throughput don't move together, and the trade-off shows up the moment you try to improve one. Say writes to the likes table go straight to the database, one at a time:

```
No batching: 1 write per request  → 1,000 writes/sec, each lands in ~5ms
Batched:     50 writes per flush  → 10,000 writes/sec, but the first write
             (every 100ms)          in each batch now waits up to 100ms
```

Throughput goes up roughly 10x. Latency for an unlucky request goes from 5ms to 100ms, on the same hardware. Optimize for latency on anything in the user's direct path, like a like button or a page load. Optimize for throughput on anything running behind a queue that nobody's staring at, like analytics or batch exports.

```
99.9% uptime        → at most ~8.7 hours of downtime a year
p99 latency < 200ms → the slowest 1% of requests still feel instant
1M DAU supported    → without the app falling over
```

### Capacity Estimation

In an interview, or in production planning, you'll need to estimate servers, storage, and throughput on the spot. Powers of 2 make that fast:

| Power of 2 | ≈ Decimal | Name |
|---|---|---|
| 2^10 | 1 thousand | KB |
| 2^20 | 1 million | MB |
| 2^30 | 1 billion | GB |
| 2^40 | 1 trillion | TB |

Start from DAU (Daily Active Users) and work outward. Say our app has 100M DAU, each posting 10 things a day and reading 1,000:

```
Writes = 100M × 10    = 1B posts/day
Reads  = 100M × 1,000 = 100B reads/day   → 100:1 read/write ratio
```

That 100:1 ratio alone decides most of what comes later. It's why caching, read replicas, and CDNs show up so often in this post, and why write scaling gets so little help by comparison.

Storage follows the same logic. If 10% of posts carry a photo:

```
1 text post  ≈ 500 bytes   → 500 bytes × 1B posts    = 0.5 TB/day
1 photo post ≈ 2 MB        → 2 MB × 100M photo posts = 200 TB/day

Total ≈ 200.5 TB/day → photos dominate, a CDN isn't optional
```

And compute. At 10,000 requests/second, 10ms of CPU each:

```
10,000 req/s × 10ms = 100,000 ms/s of CPU needed
1 core = 1,000 ms/s  →  100 cores  →  ÷4 cores/server = 25 servers
```

25 servers, sitting behind a load balancer. Which is exactly where High Level Design picks up, once the data model and API exist to justify it.

![System design learning path: LLD before HLD](/images/blog/system-design/intro.jpeg)

---

## Core Entities

Before any API, write down what the system is actually storing and how those things relate. This is the part most people skip on the way to the architecture diagram, and it's also why that diagram ends up as fan fiction: a box labeled "database" with nothing underneath it. For the social app, four entities cover everything:

```
User
  id, username, created_at

Photo
  id, user_id, caption, url, created_at

Like
  id, user_id, photo_id, created_at

Message
  id, sender_id, receiver_id, body, created_at
```

Every endpoint in the next section maps to one of these. `POST /photos` creates a `Photo`. `POST /likes` creates a `Like` tied to a `User` and a `Photo`. Nothing in High Level Design (sharding, caching, queues) makes sense without this list existing first: you shard a table, not a vague idea of "the database."

---

## API / System Interface

Concretely, the API surface for these entities looks like this:

```
GET  /home
GET  /feed
POST /likes
POST /photos
POST /messages
```

Three protocols can carry that traffic, and they solve different problems. Think of the API as the menu for this app: REST is a regular printed menu everyone already knows how to read, GraphQL lets the customer build a custom order from the same ingredients, and gRPC is the fast internal radio the kitchen staff use with each other, never handed to a customer.

**REST** is the default for a public API: cacheable, debuggable in a browser, and every client library on earth already speaks it. Unless you have a specific reason to reach for something else, start here. `POST /photos` in full looks like this:

```
POST /v1/photos
Request:
{
  "caption": "sunset at the beach",
  "image": "<binary or base64>"
}

Response: 201 Created
{
  "id": "photo_8f2a1",
  "url": "https://cdn.app.com/photos/8f2a1.jpg",
  "caption": "sunset at the beach",
  "created_at": "2026-05-15T10:00:00Z"
}
```

Three details in that shape matter more than they look:

- **Naming**: plural nouns for collections (`/photos`, not `/photo`), and nouns instead of verbs (`POST /likes`, not `/like-a-post`). The HTTP verb already says what's happening; the path just says what it's happening to.
- **Versioning**: the `/v1/` prefix. If `image` later gets renamed to `media_url`, old clients calling `/v1/photos` keep working unchanged, while `/v2/photos` ships the new shape.
- **Response shape**: the client gets back exactly these fields, no more, no less. That rigidity is the trade GraphQL exists to remove.

**GraphQL** earns its complexity when several different clients want different shapes of the same data: a web app, an iOS app, and a partner integration, all reading the same `Photo` entity but needing different fields. Skip it for a single-client CRUD API (REST is less work for the same result), and skip it for a public API where query cost has to stay predictable. A client-defined query is a client-defined load test on your database.

**gRPC** is the default for internal service-to-service calls, where you control both ends and nobody's reading the payload in a browser tab.

Why does the internal case favor gRPC specifically? Because the wire format is different. REST usually ships JSON:

```
{"user_id":"abc-123","name":"Maula","age":24}  → ~100 bytes, human-readable, text-parsed
```

gRPC ships Protocol Buffers: binary, not human-readable, deserialized straight into memory instead of parsed character by character.

```
[binary-encoded Protobuf message]  → ~35 bytes, about 65% smaller than the JSON above
```

That gap compounds at scale. A chat service pushing 50,000 messages/second to a notification service:

```
JSON:  50,000 × 100 bytes = 5 MB/s
Proto: 50,000 ×  35 bytes = 1.75 MB/s   → ~65% less bandwidth, every second
```

Over a month, that's hundreds of gigabytes of intra-datacenter transfer that didn't need to exist.

---

## Data Flow

Before the infrastructure, trace what actually happens, step by step, when a user hits `POST /photos`. Every piece named here gets built up properly in the next section:

```
1. Client sends POST /v1/photos to the load balancer
2. Load balancer routes it to any stateless app server
3. Server writes the image to object storage (S3/R2)
4. Server writes the Photo row to the correct shard, invalidates the cache
5. Server pushes a background job to a queue
6. Server responds 201 Created, the client sees the photo immediately
7. A worker picks up the job later: thumbnail, notify followers, async
```

Notice step 6 happens before step 7 finishes. The user never waits on the slow part. That single ordering choice, respond first, do the slow work after, is the reason a queue exists at all, and it's worth holding onto before High Level Design explains each box in the flow above.

---

## High Level Design

### Scaling: Up or Out?

Start concrete. One backend, one database, 1,000 users: the box sits around 12% CPU, completely fine. Then the app grows. 1,000 users becomes a million, and the same box is pinned at 100% CPU, every request competing for the same core. At that point you have two options.

**Vertical scaling (scale up)** means making the existing machine bigger: more RAM, more CPU, more storage. In AWS terms, that's upgrading instance types:

```
t2.micro    → 1 vCPU,   1 GB RAM   → ~$0.012/hour  (the free-tier starter box)
x1.32xlarge → 128 vCPUs, 1,952 GB RAM → ~$13.34/hour (AWS's largest memory-optimized box)
```

Roughly 1,150x the price for about 128x the compute. That's the "exponential cost" problem, in actual numbers, and it's on top of two other limits: you can't buy a server with infinite cores, and the "one super server" is a single point of failure. Simple to do, no code changes required, but it has a hard ceiling.

**Horizontal scaling (scale out)** means adding more machines instead of upgrading the one you have. Instead of one `x1.32xlarge` trying to handle 10,000 requests/sec alone, run ten `t3.large` instances (2 vCPUs each) behind a load balancer, each handling about 1,000 requests/sec. Any one of them can die without taking the other nine down, and the fleet keeps growing as long as you keep adding boxes. The cost is complexity, and a lot of it.

Don't treat that complexity as optional. It's the price of staying up when a machine dies at 3am, and the next few sections are about paying it well.

### The Load Balancer

The moment you have multiple servers, clients can't be handed a list of IPs and left to pick one. You need a traffic cop in front of the fleet. All requests hit the load balancer, which routes them across healthy servers using one of a few strategies:

- **Round Robin**: distribute in order, A → B → A → B. Simple and predictable.
- **Least Connection**: send traffic to whichever server is doing the least work right now. Better for uneven request sizes.
- **IP Hash**: the same client always lands on the same server. Useful when a server-local cache matters.

Where you place the load balancer in the OSI model changes what it's allowed to see:

**Layer 4, Transport**: sees an IP address and a port, nothing else (`1.2.3.4 → forward to Server A`). It's fast and handles massive throughput, but it's blind to content. It can't tell a video stream from an API call.

![Layer 4 load balancer: routes by IP and port only](/images/blog/system-design/layer4-lb.png)

**Layer 7, Application**: reads HTTP headers, URLs, and cookies (`/checkout → payment server cluster`). That enables smart, per-route decisions, at the cost of a small latency hit from decrypting and inspecting each packet. For most modern applications, that trade is worth it. Layer 7 is the right default, and it's the one that routed our `POST /photos` call in the data flow above.

![Layer 7 load balancer: routes by URL, headers, and cookies](/images/blog/system-design/layer7-lb.png)

### The "State" Problem

Horizontal scaling introduces a problem vertical scaling never had: server memory is local. User A logs in and hits Server 1. Their session lives in Server 1's RAM. Their next request routes to Server 2, which has no idea who they are. The user gets logged out, for no reason they can see.

![Stateful architecture: session tied to a single server](/images/blog/system-design/stateful-problem.png)

A tempting patch is **sticky sessions**: always route User A to Server A. It works, but it quietly makes auto-scaling pointless. If Server A dies, User A loses everything anyway.

![Sticky sessions: when Server A goes down, the user loses their session](/images/blog/system-design/sticky-sessions.png)

The real fix is to go **stateless**: the server keeps zero information about the user in its own memory. Move session data out of the server and into a shared layer like Redis, and any server can validate any request by checking it there.

```
Request → Server 1 → check Redis → valid → respond
         (Server 1 dies)
Request → Server 2 → check Redis → still valid → respond
```

Treat your servers like cattle, not pets. Kill any one of them, replace it instantly, and lose zero user data. The state lives in Redis, not in the server. This is also step 2 of the data flow above: any stateless server can pick up that `POST /photos` call.

![Stateless architecture: session stored in Redis, any server can handle any request](/images/blog/system-design/stateless-solution.png)

### Proxies: Forward vs Reverse

Two terms that sound similar and mean opposite things. A **forward proxy** acts on behalf of the client: it masks your IP from the server you're talking to, which is exactly what a VPN does. A **reverse proxy** acts on behalf of the server: the client never learns which backend actually handled the request. The load balancer from the last section *is* a reverse proxy, and it usually does more than route. SSL termination (so backend servers don't pay the cost of decrypting HTTPS) and caching responses without hitting the origin at all are both part of the job.

A minimal stack, so far, looks like this:

```
Internet → Reverse Proxy (SSL) → Layer 7 Load Balancer → Stateless Servers → Redis → Database
```

### The Database Becomes the Bottleneck

Every request that hits the same database eventually turns it into the ceiling on the whole system. The fix is almost never a bigger database. It's a cache in front of it, basically a cheat-sheet with the answers to the questions people ask most, so the database only gets bothered with the rare question nobody's asked yet. Say the same `Photo` row gets requested 10,000 times:

```
9,999 requests → served from Redis (in-memory)
    1 request  → actually hits the database (disk)
```

The database barely notices. This only works because reads are idempotent: asking for the same thing twice doesn't change anything, so it's safe to cache, replicate, or serve from anywhere.

![A cache sitting between the server fleet and the database: 9,999 requests served from Redis, 1 from disk](/images/blog/system-design/cache-layer.png)

That's also why read scaling is the easier half of this problem. A few tools, stacked:

- **Replicas**: a primary streams its write-ahead log to followers, and the followers serve reads independently.
- **Caches**: Redis or Memcached in front of the database, for anything requested more than once.
- **CDNs**: edge copies of static content, geographically close to the reader.
- **CQRS**: splitting the write model from one or more read models, each shaped for its own query pattern.

![The primary takes writes; two replicas branch off it to absorb reads](/images/blog/system-design/read-replicas.png)

Put the read and write paths side by side and the cache-aside pattern falls out on its own: a read checks the cache first and only falls through to a replica on a miss, and a write goes straight to the primary, which ships its change log to the replicas and tells the cache to drop the now-stale key.

```
Read:  GET photo:8f2a1 → cache hit → return
                       → cache miss → read replica → cache it → return

Write: UPDATE → primary → ACK client
             → WAL stream (async) → replicas
             → invalidate cache key
```

![Sequence diagram: a cache-hit/cache-miss read path, and a write that invalidates the cache after committing to the primary](/images/blog/system-design/cache-sequence.png)

Notice the write path never touches the cache directly, only invalidates it. The cache is never the source of truth. It's a disposable, rebuildable shortcut to it.

Writes are the hard half of this problem, because a write has to land somewhere authoritative. There's no "serve it from the nearest cache" option for data that's about to change:

- **Sharding**: split the dataset by a key, so different writes land on different nodes.
- **Batching**: buffer writes in Kafka or a queue and apply them in bulk. Throughput goes up; so does end-to-end latency, and that's the trade, not a side effect.

### Sharding: When One Database Isn't Enough

Replicas solve read load, but they don't add write capacity. Every write still funnels through the one primary. When writes alone outgrow a single machine, replication stops being the answer, and the fix is to partition the data itself, like splitting one overloaded warehouse into several regional ones, each responsible for its own slice of customers.

```
Shard A: users 0 to 10M
Shard B: users 10M to 20M
Shard C: users 20M to 30M
```

Sharding and replication aren't competing strategies, they stack. Each shard keeps its own primary and its own read replicas:

![Two shards, each with its own primary and read replicas, split by user ID range](/images/blog/system-design/sharding-diagram.png)

The same idea works on a simple keyed table: rows whose key falls in `A` to `G` live on one shard, `H` to `Z` on another, each a complete, independent table on its own node.

![A single table partitioned by key range into an A-G shard and an H-Z shard](/images/blog/system-design/sharding-key-example.png)

The gain is linear write scaling: add a shard, add capacity. The cost shows up the moment a query needs more than one key. "Get this one user's photos" is still cheap, but "get everyone's photos in this city" now has to fan out across every shard and merge the results, and rebalancing a shard that gets hot is its own project. This is a months-of-engineering decision, not a config flag.

### Where Files Don't Belong

A profile photo or a video doesn't belong inside a relational database. It bloats the database, slows down every backup, and buys you nothing a dedicated store doesn't already do better. Put files in object storage (S3, R2), a separate storage unit built for exactly this, with a CDN in front, a delivery truck parked near every city, so they're served from somewhere close to the reader instead of from your origin every time.

This is step 3 of the data flow from before: the image itself goes to object storage, while only the `Photo` row (`id`, `caption`, `url`) lands in the shard. And step 5 is the reason a queue exists: say someone uploads a video instead of a photo. Should the request wait while the backend processes thumbnails, notifications, analytics, and transcoding? No. The request finishes as soon as the file lands in storage, and a queue hands the slow work to background workers:

```
POST /upload → write to object storage → push job to queue → respond 200
                                                ↓
                   workers: thumbnail, transcode, notify, analytics (async)
```

The user gets a fast response. The expensive work happens where nobody's waiting on it. Put this next to the sharded database from the last section, and the system now has three distinct places data can live, each doing the one thing it's good at: cache for hot reads, shards for structured records, object storage + CDN for anything large and mostly-static, with a queue absorbing whatever's too slow to do inline.

![Full architecture: load balancer, servers, cache, two sharded databases, blob storage behind a CDN, and a queue feeding background workers](/images/blog/system-design/full-architecture-files.png)

---

## Deep Dives

With the high-level design in place, these are the follow-up questions that actually separate a working system from a fragile one.

### Planning for Failure

Servers crash, databases go down, and regions disappear eventually, to every system that runs long enough. That's not a hypothetical to design around later.

The "when" is a cost comparison, not a feeling: redundancy means running extra machines and extra ops surface, so it's worth building the moment the cost of an outage (locked-out users, lost revenue, lost trust) outgrows the cost of running two of everything instead of one. For most products past their first few thousand users, that line gets crossed fast. Redundancy shows up in a few concrete forms:

- **Multiple servers**: one dies, the others keep serving.
- **Replicated data**: every write lives in two or more places.
- **Health checks**: ping every few seconds, pull whatever stops answering.
- **Retries**: a failed call gets tried again, ideally somewhere else.
- **Failover**: the primary dies, a replica takes its place automatically.

The goal was never "nothing ever fails." It's that failure in one part doesn't take down everything else.

### Observability: Seeing What the System Is Doing

A distributed system fails in ways a single server never could: one slow dependency, three services away, with no single obvious stack trace. Three tools turn that into something debuggable:

- **Logs** tell you what happened.
- **Metrics** tell you how the system is behaving, over time.
- **Traces** tell you how one request moved across every service it touched. On our `POST /photos` flow, a trace is what shows you whether a slow upload stalled at object storage, the queue, or the worker.

Skip these, and a production incident turns into a group chat full of guesses. This is also the last piece on the diagram: everything built so far, watched end to end:

![The same architecture with an observability layer added after the workers: logs, metrics, and traces covering every piece](/images/blog/system-design/full-architecture-observability.png)

### The Over-Engineering Trap

It's tempting to read a list like this and think system design means adding as much infrastructure as possible. It doesn't. Every component you add is also something that can break, and something somebody has to operate at 3am:

- A cache can go stale.
- A queue can deliver the same message twice.
- A replica can lag behind the primary.
- Sharding makes every cross-partition query harder.
- A service per verb (microservices) trades function calls for network calls, and network calls fail in ways function calls don't.
- Kafka buys an ordered, durable log and decouples producers from consumers, and it's one more distributed system you now have to run.
- Kubernetes automates scaling and healing, and it's a second control plane to understand before the first incident.
- Ten databases, one per feature, means ten things to back up, patch, and page someone about.

None of this is an argument against using them. It's an argument for using them because something actually broke, not because they looked good on a diagram.

### The Method

The question that matters, every time: what problem appeared that forced you to add this component? Not what's trendiest, not what the last company you worked at used. A real, observed bottleneck forces it. The loop is four steps, repeated:

```
1. Start simple: one server is correct until it isn't
2. Find the break: what failed, under real load
3. Smallest fix: resolve that bottleneck, nothing more
4. Repeat
```

That loop, applied honestly, is most of what "system design" actually is. Here's roughly what each lever costs and when it's worth pulling:

| Lever | Gains | Costs | When to reach for it |
|---|---|---|---|
| Fix the bottleneck (profile first) | Often free; multiplies every later lever | Needs real profiling skill; sometimes isn't enough alone | Always first, before any infrastructure change |
| Vertical scaling | Zero code changes, simple ops, fastest relief | Fixed ceiling, one failure domain, steep price at the top | Default first infra move; stateful DBs; short-term relief |
| Caching (Redis/Memcached) | Orders-of-magnitude latency drop; absorbs hot keys | Invalidation is hard; staleness windows; stampede risk | Any read-heavy path with repeated or idempotent reads |
| Read replicas | Linear read scaling; geo-locality | Replication lag; adds no write capacity | Read-heavy, tolerant of seconds-old data; after caching |
| CDN / edge caching | Latency close to users globally; absorbs static traffic | Cache-invalidation races; TLS termination at the edge | Any public-facing system with static or cacheable assets |
| Horizontal scaling (stateless tier) | No real ceiling; cheap per unit; fault tolerant | Requires stateless design; a network hop per request | Stateless app tier once a single box is saturated |
| Vertical partitioning | Easy, incremental, reversible | Finite, smallest unit is a table | Moderate growth, schema splits naturally; before sharding |
| Sharding | Linear write scaling; isolated hot partitions | Cross-shard queries painful; rebalancing is months of work | Write-heavy, dataset exceeds what one node can hold |

---

## Where This Leaves You

Start to finish, that's the ladder: requirements, entities, API, data flow, infrastructure built only where a real bottleneck forced it, through caching, replicas, sharding, object storage, redundancy, and observability. Every piece on that ladder exists because something specific broke first, not because it looked good on an architecture diagram.

Deliberately left out: the CAP theorem, consistency models, and what happens when two regions have to agree with each other. Those only make sense once you've felt the problem they solve, which, if you've gotten this far, you're close to.

Before reaching for the next piece of infrastructure, check which rung your current system is actually standing on.
