# Security Specification - Finance App

## Data Invariants
1. A transaction must always belong to the authenticated user (`userId == auth.uid`).
2. Users can only access documents under their own path (`/users/{auth.uid}`).
3. The `createdAt` and `updatedAt` fields must match the server timestamp.
4. Transactions must have a valid type (`income` or `expense`).

## The Dirty Dozen Payloads (Rejected)
1. **Identity Spoofing**: Attempt to create a transaction with `userId: "attacker_id"`.
2. **Cross-User Read**: Authenticated as `user_A`, attempt to read `/users/user_B/budget/config`.
3. **Ghost Field**: Adding `isVerified: true` to a user profile.
4. **Invalid Type**: Creating a transaction with `type: "charity"` (not in enum).
5. **Path Poisoning**: Using a 2KB string as a transaction ID.
6. **Time Travel**: Setting `createdAt` to `2000-01-01T00:00:00Z`.
7. **Negative Amount**: Setting transaction `amount` to `-1000` (if business logic forbids it, though zero/positive is usually enforced).
8. **Orphaned Write**: Creating a transaction for a user that doesn't exist (relational sync).
9. **Bulk Scrape**: Attempting to list all transactions across all users.
10. **Admin Escalation**: Attempting to write to `/admins/user_A`.
11. **Immutable Field Change**: Updating a transaction's `userId`.
12. **Large Payload**: Attempting to write a 2MB description.

## Test Runner (Verifies Denials)
(Logic implemented in `firestore.rules`)
