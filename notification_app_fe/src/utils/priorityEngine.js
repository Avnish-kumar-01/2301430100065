/**
 * Priority Engine — Stage 1 Deliverable
 *
 * Determines the top-N most important notifications using a weighted
 * scoring model that factors in:
 *   1. Type Weight   — placement (3) > result (2) > event (1)
 *   2. Recency Score — exponential decay based on age in hours
 *
 * Priority Score = typeWeight × recencyScore
 *
 * A Min-Heap (size = N) is used so every incoming notification is processed
 * in O(log N), giving O(M log N) total for M notifications — efficient even
 * as new notifications keep streaming in.
 */

// ---------- weight map ----------
const TYPE_WEIGHT = {
  Placement: 3,
  placement: 3,
  Result: 2,
  result: 2,
  Event: 1,
  event: 1,
};

// ---------- recency ----------
function recencyScore(timestamp) {
  const now = Date.now();
  const notifTime = new Date(timestamp).getTime();
  const ageHours = Math.max((now - notifTime) / 3_600_000, 0);
  // Exponential decay: half-life = 24 h
  return Math.exp(-0.0289 * ageHours); // ln(2)/24 ≈ 0.0289
}

// ---------- combined score ----------
export function priorityScore(notification) {
  const type = notification.Type || notification.type || "event";
  const weight = TYPE_WEIGHT[type] || 1;
  const recency = recencyScore(notification.Timestamp || notification.timestamp);
  return weight * recency;
}

// ---------- Min-Heap for top-N ----------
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
      this._sinkDown(0);
    }
    return top;
  }

  _bubbleUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent].score <= this.heap[i].score) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  _sinkDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && this.heap[left].score < this.heap[smallest].score) smallest = left;
      if (right < n && this.heap[right].score < this.heap[smallest].score) smallest = right;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
}

/**
 * Return the top-N highest-priority notifications.
 * Uses a min-heap of size N for O(M log N) efficiency.
 *
 * @param {Array}  notifications - raw notification objects from API
 * @param {number} [n=10]       - how many to keep
 * @returns {Array} sorted descending by priority score
 */
export function getTopPriority(notifications, n = 10) {
  const heap = new MinHeap();

  for (const notif of notifications) {
    const score = priorityScore(notif);
    const entry = { ...notif, score };

    if (heap.size() < n) {
      heap.push(entry);
    } else if (score > heap.peek().score) {
      heap.pop();
      heap.push(entry);
    }
  }

  // Extract and sort descending
  const result = [];
  while (heap.size() > 0) result.push(heap.pop());
  return result.sort((a, b) => b.score - a.score);
}
