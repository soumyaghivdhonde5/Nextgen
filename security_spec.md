# Security Specification — NextGen Cargo & Logistics

## Data Invariants
1. A public `shipments/{trackingId}` document contains strictly non-PII freight telemetry and can only be retrieved individually via exact `trackingId` (`get`), never listed/scraped without auth ownership or admin privilege.
2. Private `bookings/{bookingId}` records isolate shipper PII (`contactName`, `contactEmail`, `contactPhone`, `pickupAddress`, `deliveryAddress`) and are strictly readable only by the document `ownerId` or a verified admin.
3. Creating a `booking` requires the companion `shipment` document to exist in the same atomic batch (`existsAfter`).
4. All client mutations require a verified Google Auth user (`email_verified == true`), matching `ownerId == request.auth.uid`, and server-enforced timestamps (`request.time`).
5. Terminal statuses (`delivered`, `cancelled`) cannot be transitioned by non-admin users.
6. Document IDs are hardened against poisoning (`^[a-zA-Z0-9_\-]+$`, max 128 chars) and every string field has strict `.size()` bounds.

## Dirty Dozen Adversarial Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated shipment creation**: `POST /shipments/NGC-2026-9999` with `auth: null`.
2. **Identity spoofing on booking**: Signed-in user `uid_a` creates `bookings/BK-1` with `ownerId: "uid_b"`.
3. **Orphaned booking without shipment**: Signed-in user creates `bookings/BK-2` referencing non-existent `trackingId: "NGC-FAKE-0001"` outside batch.
4. **Shadow field injection**: Creating `shipments/NGC-2026-1111` with extra field `isAdminApproved: true`.
5. **Public scraping of PII bookings**: User `uid_a` runs `list /bookings` without `where('ownerId', '==', 'uid_a')`.
6. **Cross-user PII read**: User `uid_a` runs `get /bookings/BK-uid_b`.
7. **Email spoofing for admin**: User with `email: "soumyaghivdhonde5@gmail.com"` and `email_verified: false` tries to update shipment status to `delivered`.
8. **ID poisoning**: Creating `shipments/invalid$$id..with..spaces` or >128 chars.
9. **Client timestamp forgery**: Creating `enquiries/ENQ-1` with `createdAt` set to a hardcoded past date instead of `serverTimestamp()`.
10. **Terminal state resurrection**: Owner updates a `delivered` booking back to `booked`.
11. **Value poisoning on checkpoints**: Setting `checkpoints` to an array of 50 elements (exceeds cap of 10).
12. **Client self-promotion**: Writing `{ active: true }` to `/admins/{ownUid}`.

## Red Team Audit Summary
- **Identity Spoofing**: Blocked via `incoming().ownerId == request.auth.uid` on create and `incoming().ownerId == existing().ownerId` on update.
- **State Shortcutting**: Non-admins may only set `status: 'cancelled'` on non-terminal bookings/shipments; only verified admins advance transit statuses.
- **Resource Poisoning**: Every document ID uses `isValidId()`, every string enforces `.size()`, and `checkpoints` is bounded to `<= 10`.
- **PII Blanket Leak**: `bookings`, `enquiries`, and `quotes` contain all PII and forbid reads/lists by non-owners.
- **Quote Storage Isolation**: Firebase Storage paths under `quotes/{userId}/{quoteId}/{fileName}` allow writes only by the verified owner (capped at 5 MB and safe MIME types) and reads only by the owner or verified admin (`storage.rules`).
