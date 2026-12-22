# Decisions

## Proposed for MVP

- Local-first, offline-capable extension behavior; no account or API dependency.
- Bundled categorized library with stable IDs and user-controlled category selection.
- Pure deterministic whole-token and contiguous-phrase matching.
- Timing is optional and explicitly labeled by source; never present estimates as exact.
- One mute controller owns extension mute transitions; caption renderer is independent.
- No skip/seek, original media modification, or production-data migration.

## Approval required before implementation

- **Library/schema**: category taxonomy, term inclusion, provenance/license, custom term format, schema versioning and migration behavior.
- **Account handling**: whether accounts exist at all, identity provider, credentials/token storage, privacy/retention, and security review.
- **Synchronization**: opt-in semantics, conflict resolution, server authority, deletion propagation, encryption, and offline behavior.
- **Future database**: SQLite schema, data retention, backup, migration, and whether any user data leaves the device.
- **Renderer fallback**: whether to mask an entire caption when word spans are unavailable.

No approval is needed to review or refine these proposed documents. Implementation should wait for the listed product decisions where applicable.
