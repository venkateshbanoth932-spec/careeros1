# CareerOS Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity Isolation (PII Protection)**: Every document in `/users/{userId}` and its subcollections (`/roadmapProgress`, `/assessments`, `/resumes`, `/advisorSessions`, `/savedItems`, `/activities`) is strictly private to the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). Blanket `list` queries on `/users` are forbidden (`allow list: if false;`).
2. **Master Gate Parent Existence**: Subcollection single-document writes (`create`, `update`, `delete`) require the parent `/users/{userId}` document to exist with `uid == request.auth.uid`.
3. **Immutable Ownership & Creation Timestamps**: `uid` / `userId` and `createdAt` can never be reassigned after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Strict Schema & Volumetric Bounds**: All documents enforce `keys().hasAll(...)` and `keys().hasOnly(...)` on create, action-scoped `affectedKeys().hasOnly(...)` on update, `isValidId()` on every path ID, and `.size()` limits on every string and array.
5. **Query Enforcer on Subcollection Lists**: Every `allow list` on a subcollection explicitly checks `isOwner(userId) && resource.data.userId == request.auth.uid` without calling `get()` or `exists()`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Profile Read**: Unauthenticated `getDoc(/users/u1)` -> Denied (`request.auth == null`).
2. **Cross-User Profile Snooping**: Signed-in user `u2` calls `getDoc(/users/u1)` -> Denied (`request.auth.uid != userId`).
3. **Directory Enumeration (PII Scraping)**: Signed-in user `u2` calls `getDocs(/users)` -> Denied (`allow list: if false`).
4. **Unverified Email Write**: Signed-in user with `email_verified: false` attempts `setDoc(/users/u1, ...)` -> Denied.
5. **Identity Spoofing on Create**: User `u1` creates `/users/u1` with `uid: "u2"` or `/users/u1/assessments/a1` with `userId: "u2"` -> Denied.
6. **Shadow / Ghost Field Injection**: User `u1` creates `/users/u1` with an extra field `isAdmin: true` -> Denied (`keys().hasOnly(...)`).
7. **ID Poisoning (Denial of Wallet)**: User `u1` writes `/users/u1/resumes/<2000-char-invalid-id>` -> Denied (`isValidId()`).
8. **Timestamp Forgery**: User `u1` sets `createdAt: Timestamp(2099-01-01)` instead of `serverTimestamp()` -> Denied (`incoming().createdAt == request.time`).
9. **Immutable Field Tampering**: User `u1` updates `/users/u1` attempting to mutate `createdAt` or `uid` -> Denied (`affectedKeys().hasOnly(...)` + immutability check).
10. **Array Exhaustion Attack**: User `u1` sends 500 strings in `skills` or `completedTopicIds` -> Denied (`skills.size() <= 40`, `completedTopicIds.size() <= 120`).
11. **Out-of-Bounds Score Tampering**: User `u1` writes `careerReadinessScore: 999` or assessment `score: -50` -> Denied (`>= 0 && <= 100`).
12. **Orphaned Subcollection Write**: User `u1` writes `/users/u1/resumes/default` before `/users/u1` exists -> Denied (`exists(/databases/$(database)/documents/users/$(userId))`).
