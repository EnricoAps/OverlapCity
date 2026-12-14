# Security Specification — Skyscrapers Studio

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can ONLY be read (`get`), created, or updated by the authenticated user whose `request.auth.uid == userId`.
2. Collection listing (`allow list`) on `/users` is strictly denied to prevent user enumeration or PII scraping.
3. Document deletion (`allow delete`) on `/users/{userId}` is denied from client SDKs; accounts retain integrity.
4. `uid` inside the document MUST always equal `{userId}` and `request.auth.uid`, and cannot be changed on update.
5. `createdAt` MUST equal `request.time` on creation and MUST remain immutable on update; `updatedAt` MUST equal `request.time` on creation and update.
6. Solved puzzle counters (`solved4x4`, `solved5x5`, `solved6x6`, `totalSolved`) MUST be non-negative integers (`int`, `>= 0`, `<= 1000000`) and `totalSolved == solved4x4 + solved5x5 + solved6x6`.
7. All string fields enforce explicit `size()` limits matching `firebase-blueprint.json`.

## 2. Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated read on `/users/userA`.
2. Authenticated `userB` attempting `get` on `/users/userA`.
3. Authenticated `userB` attempting `list` on `/users`.
4. Authenticated `userA` attempting `create` on `/users/userA` with `uid: "userB"` (identity spoofing).
5. Authenticated `userA` attempting `create` on `/users/userA` with an extra shadow field `isAdmin: true`.
6. Authenticated `userA` attempting `create` on `/users/userA` with `solved4x4: -5`.
7. Authenticated `userA` attempting `create` on `/users/userA` with `totalSolved: 999` while `solved4x4: 0, solved5x5: 0, solved6x6: 0` (inconsistent sum).
8. Authenticated `userA` attempting `update` on `/users/userA` altering `createdAt`.
9. Authenticated `userA` attempting `update` on `/users/userA` altering `uid`.
10. Authenticated `userA` attempting `update` on `/users/userA` injecting a 5000-char `displayName`.
11. Authenticated `userA` attempting `update` on `/users/userA` with `themeMode: "neon"`.
12. Authenticated `userA` attempting `delete` on `/users/userA`.
