# Visualization Catalog

## Web Engineering (`web`)
- [x] `how-the-web-works`: DNS lookup -> TCP 3-Way Handshake -> TLS 1.3 -> HTTP -> DOM/CSSOM rendering pipeline (`cold-visit` vs `warm-visit` with `304 Not Modified`).
- [x] `api-request-lifecycle`: Interactive HTTP & REST API request flow across Browser, API Gateway/Auth Middleware, Redis Cache, and Database (`200 OK`, `Cache Hit`, `401 Unauthorized`).

## Algorithms & Data Structures (`algorithms`)
- [x] `bubble-sort`: Step-by-step comparison and swap animation with custom array input.
- [x] `selection-sort`: Step-by-step minimum scan and swap animation with custom array input.
- [x] `insertion-sort`: Step-by-step key selection, shifting, and insertion animation with custom array input.
- [x] `quick-sort`: Divide & Conquer Lomuto partitioning with Pivot, `i`/`j` pointers, active subarray range, and recursion depth.
- [x] `merge-sort`: Recursive Left/Right splitting, temporary merge buffer, and depth-aware animation.
- [x] `binary-tree`: Interactive BST with Insert, Delete (including Root Inorder Successor), BFT, DFT (Pre/In/Post), BFS, and DFS.
- [x] `array-operations`: Contiguous memory Array with Insert, Update, Delete, and Traversal.
- [x] `singly-linked-list`: Singly Linked List (`next → null`) with Insert, Update, Delete, and Traversal.
- [x] `doubly-linked-list`: Doubly Linked List (`prev ⇄ next`) with Insert, Update, Delete, and Traversal.
- [x] `circular-linked-list`: Circular Linked List (`tail.next → HEAD`) with Insert, Update, Delete, and Traversal.

## Databases (`database`)
- [x] `sql-select-where`: Interactive SQL `SELECT ... FROM users [WHERE ...]` pipeline with live mock table scanning, row filtering, column projection, and custom query input.
- [x] `sql-insert`: Interactive SQL `INSERT INTO users ... VALUES ...` with schema & primary key validation, row append, and commit.
- [x] `sql-update`: Interactive SQL `UPDATE users SET ... [WHERE ...]` with row scanning, in-place cell highlighting, and commit.
- [x] `sql-delete`: Interactive SQL `DELETE FROM users [WHERE ...]` with row marking, removal, and commit.
- [x] `sql-join`: Interactive SQL `INNER`, `LEFT`, `RIGHT`, and `FULL OUTER JOIN` across `employees` and `departments` with optional `WHERE` filtering.
- [x] `sql-aggregate-groupby`: SQL execution order `FROM → WHERE → GROUP BY → COUNT/SUM/AVG/MAX/MIN → HAVING` with live group buckets.

## Planned Topics
- [ ] `js-event-loop`: Call Stack, Web APIs, Microtask Queue, and Macrotask Queue execution order.
- [ ] `jwt-auth-flow`: Access Token & Refresh Token lifecycle with silent token rotation.
