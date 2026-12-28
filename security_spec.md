# HavenNaija Security Specification

## 1. Data Invariants
- **Listings (`/listings/{listingId}`)**: Publicly readable catalog items. Only a verified HavenNaija admin (`isAdmin()`) may create, update, or delete listings. `createdBy` must match `request.auth.uid` on creation and remain immutable on updates. `createdAt` must equal `request.time` on creation and remain immutable. `updatedAt` must equal `request.time`.
- **Inspection Bookings (`/inspections/{inspectionId}`)**: Visitors can submit a new booking (`create`) with `status == "pending"` and `createdAt == request.time`. No unauthenticated or non-admin user may `get`, `list`, `update`, or `delete` inspection bookings because they contain PII (`fullName`, `phone`). Only verified admins can read, update status (`affectedKeys().hasOnly(['status', 'updatedAt'])`), or delete bookings.
- **Property Requests (`/requests/{requestId}`)**: Visitors can submit a new sourcing request (`create`) with `status == "new"` and `createdAt == request.time`. No non-admin user may `get`, `list`, `update`, or `delete` sourcing requests (PII isolation). Only verified admins can read, update status, or delete requests.
- **Admins (`/admins/{uid}`)**: Verified email match for the bootstrapped initial admin (`ahmadibrahim20nd2466@gmail.com` with `email_verified == true`) or membership in `/admins/{uid}`. Users can read only their own `/admins/{uid}` document; only existing admins can create or delete admin records.

## 2. The Dirty Dozen Rejection Payloads
1. Unauthenticated `create` on `/listings/evil-1` -> DENIED (admin only).
2. Authenticated non-admin `create` on `/listings/evil-2` -> DENIED.
3. Unverified email spoofing `ahmadibrahim20nd2466@gmail.com` (`email_verified: false`) reading `/inspections` -> DENIED.
4. Authenticated non-admin `list` on `/inspections` -> DENIED (PII leak guard).
5. Authenticated non-admin `list` on `/requests` -> DENIED (PII leak guard).
6. Public `create` on `/inspections/bad-status` with `status: "confirmed"` -> DENIED (must start as `"pending"`).
7. Public `create` on `/inspections/shadow-field` with extra field `isAdmin: true` -> DENIED (`hasOnly` guard).
8. Public `create` on `/requests/bad-time` with forged client `createdAt` -> DENIED (`createdAt == request.time`).
9. Public `create` on `/inspections/` with 200-char junk document ID -> DENIED (`isValidId` guard).
10. Admin `update` on `/listings/hn-0418` attempting to mutate `createdBy` -> DENIED (immutable field).
11. Non-admin `create` on `/admins/{uid}` attempting self-promotion -> DENIED.
12. Public `create` on `/requests/huge-notes` with `notes.size() > 600` -> DENIED (size boundary guard).
