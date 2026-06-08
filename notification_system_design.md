# Notification System Design

## Stage 1 — Priority Inbox Algorithm

### Problem
Users lose track of important notifications due to high volume. We need a **Priority Inbox** that always displays the top-N most important notifications.

### Architecture

```
AffordMed API (GET /notifications)
        ↓
   Fetch all pages (pagination)
        ↓
   Priority Engine (Min-Heap)
        ↓
   Top-N sorted by score (desc)
        ↓
   React UI (Material UI)
```

### Scoring Algorithm

```
Priority Score = TypeWeight × RecencyScore
```

| Factor | Formula |
|--------|---------|
| **Type Weight** | Placement = 3, Result = 2, Event = 1 |
| **Recency Score** | `e^(-0.0289 × ageInHours)` — exponential decay with 24h half-life |

#### Why this approach?
- **Type weighting** reflects business importance: placements are career-critical, results are academic-critical, events are informational
- **Exponential decay** naturally deprioritizes old notifications while keeping recent ones highly ranked
- The 24-hour half-life means a placement from yesterday still outranks a fresh event

### Efficiency — Min-Heap (O(M log N))

Instead of sorting all M notifications (O(M log M)), we maintain a **Min-Heap of size N**:

1. For each notification, compute its priority score
2. If heap size < N → push
3. Else if score > heap.peek() → pop min, push new
4. Extract and sort descending

**Complexity**: O(M log N) where M = total notifications, N = inbox size

This is efficient because:
- N is small (typically 10-30)
- New notifications can be incrementally inserted without re-scoring everything
- Works well as a streaming algorithm

### Handling Continuous Incoming Notifications

When new notifications arrive:
1. Compute the priority score for the new notification
2. If it beats the current minimum in the heap → it enters the top-N
3. The evicted notification drops out
4. **No full re-computation needed** — only O(log N) per new notification

## Stage 2 — Frontend Implementation

### Tech Stack
- **React** (Vite) on `http://localhost:3000`
- **Material UI** for styling
- **React Router** for navigation
- **Logging Middleware** integration

### Pages
1. **All Notifications** (`/`) — paginated list with type filtering
2. **Priority Inbox** (`/priority`) — top-N sorted by priority score with rank badges

### Seen/Unseen Tracking
- Persisted in `localStorage`
- Visual indicators: glowing dot, colored left border, opacity change
- Toggle via eye icon on each card

### Logging Integration
The `Log()` function from `logging_middleware/logger.js` is called on:
- Page loads
- Filter changes
- Error events

## Components

```
src/
├── api/
│   └── notificationService.js   # API calls with auth
├── components/
│   ├── Navbar.jsx                # Responsive nav with mobile drawer
│   └── NotificationCard.jsx      # Card with seen/unseen UX
├── pages/
│   ├── AllNotifications.jsx      # Paginated list + filters
│   └── PriorityInbox.jsx         # Priority algorithm display
├── utils/
│   └── priorityEngine.js         # Min-Heap + scoring
├── App.jsx                       # Router + state management
├── main.jsx                      # React entry
└── theme.js                      # MUI dark theme
```

## Logging Flow

```
User Action (page load / filter change)
        ↓
    Log() call
        ↓
POST /evaluation-service/logs
        ↓
    Store Log
```