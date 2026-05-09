# Notification System Design — Priority Inbox

## Problem

Users receive a high volume of campus notifications (placements, results, events) and lose track of important ones. We need a **Priority Inbox** that always surfaces the top-N most important unread notifications.

---

## Priority Score Formula

```
score = typeWeight × 1000 + recencyScore
```

| Type      | Weight |
|-----------|--------|
| placement | 3      |
| result    | 2      |
| event     | 1      |

- `recencyScore` ∈ [0, 999] — linearly decays over 24 hours (newer = higher)
- Multiplying typeWeight by 1000 ensures type always dominates over recency, but within the same type, newer notifications rank higher

**Example:**
- A placement notification 1 hour old → score ≈ 3958
- A result notification 1 hour old → score ≈ 2958
- An event notification 30 minutes old → score ≈ 1979

---

## Data Structure: Min-Heap of size N

A **min-heap** of fixed size N is used to maintain the top-N notifications efficiently.

### Why Min-Heap?

| Operation         | Complexity |
|-------------------|------------|
| Insert            | O(log N)   |
| Check/replace min | O(log N)   |
| Get top-N sorted  | O(N log N) |
| Space             | O(N)       |

A max-heap or sorted array would require O(M log M) for M total notifications. The min-heap keeps only N items in memory at all times.

### Algorithm

```
for each incoming notification:
  if notification is read → skip
  compute score(notification)
  if heap.size < N:
    heap.push(notification)
  else if score > heap.min:
    heap.pop()          // remove lowest-priority item
    heap.push(notification)
```

This means even with millions of notifications arriving, we only ever hold N items in the heap.

---

## Handling New Notifications (Live Stream)

When a new notification arrives via `POST /notifications`:

1. It is appended to the in-memory store (or DB in production)
2. The next call to `GET /notifications/priority` rebuilds the heap from scratch — O(M log N)
3. For a true real-time system, the heap can be kept persistent in memory and updated incrementally — each new notification triggers a single O(log N) heap operation

---

## API Endpoints

| Method | Endpoint                        | Description                          |
|--------|---------------------------------|--------------------------------------|
| GET    | `/notifications/priority?n=10`  | Returns top-N priority notifications |
| GET    | `/notifications`                | Returns all notifications            |
| POST   | `/notifications`                | Add a new notification               |

---

## Frontend

- Displays top-N notifications ranked by priority score
- Color-coded by type (purple = placement, amber = result, green = event)
- Top 3 ranks highlighted in gold
- Dropdown to choose N (10 / 15 / 20)
- Auto-refreshes every 30 seconds
- "Add" form to simulate incoming notifications

---

## Files

```
notification_app_be/
  server.js           — Express server with /notifications endpoints
  priority_inbox.js   — MinHeap + PriorityInbox class

notification_app_fe/
  index.html          — Priority Inbox UI

Notification_System_Design.md  — This file
```
