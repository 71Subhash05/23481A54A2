/**
 * Priority Inbox — maintains top-N unread notifications efficiently.
 *
 * Priority score = typeWeight * 1000 + recencyScore
 *   typeWeight : placement=3, result=2, event=1
 *   recencyScore: decays with age (newer = higher score)
 *
 * Data structure: Min-Heap of size N
 *   - Insert O(log N), extract-min O(log N)
 *   - When a new notification arrives, push if heap.size < N,
 *     else replace root if new score > root score, then sift-down.
 */

const TYPE_WEIGHT = { placement: 3, result: 2, event: 1, Placement: 3, Result: 2, Event: 1 };
const RECENCY_DECAY_MS = 60 * 60 * 1000; // 1 hour unit

function score(notification) {
  const weight = TYPE_WEIGHT[notification.type] ?? 1;
  const ageMs = Date.now() - new Date(notification.timestamp).getTime();
  const recency = Math.max(0, 1 - ageMs / (24 * RECENCY_DECAY_MS)); // 0–1 over 24h
  return weight * 1000 + Math.round(recency * 999);
}

class MinHeap {
  constructor() {
    this.heap = [];
  }

  size() {
    return this.heap.length;
  }

  peek() {
    return this.heap[0];
  }

  push(item) {
    this.heap.push(item);
    this._bubbleUp(this.heap.length - 1);
  }

  pop() {
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._siftDown(0);
    }
    return top;
  }

  _bubbleUp(i) {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.heap[parent].score <= this.heap[i].score) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  _siftDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this.heap[l].score < this.heap[smallest].score) smallest = l;
      if (r < n && this.heap[r].score < this.heap[smallest].score) smallest = r;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
}

class PriorityInbox {
  constructor(n = 10) {
    this.n = n;
    this.heap = new MinHeap();
  }

  // Add a single notification — O(log N)
  add(notification) {
    if (notification.read) return; // skip read notifications
    const entry = { ...notification, score: score(notification) };
    if (this.heap.size() < this.n) {
      this.heap.push(entry);
    } else if (entry.score > this.heap.peek().score) {
      this.heap.pop();
      this.heap.push(entry);
    }
  }

  // Bulk load — O(M log N)
  load(notifications) {
    for (const n of notifications) this.add(n);
  }

  // Returns top-N sorted highest-first — O(N log N)
  getTop() {
    return [...this.heap.heap].sort((a, b) => b.score - a.score);
  }
}

module.exports = { PriorityInbox, score };
