# Decisions

## Approved guiding principles

- ISWEEP2 starts from scratch; ISweep 1 is reference-only and must not be modified or copied from.
- Goal: local-first YouTube selected-word muting and clean caption masking without changing original media or losing manual mute state.
- Documentation precedes implementation. No dependencies without explaining purpose and platform API alternatives.
- Synthetic tests and real-video integration evidence are both required; unit tests alone do not establish YouTube behavior.
- Video positions use video-relative milliseconds. Segment timestamps are not verified word timestamps.

## Proposed implementation contracts (not approved schemas)

- Extension-first order: local preferences, bundled library, pure matcher, YouTube adapter, event validator, one mute controller, independent renderer.
- MVP should not require a server; offline local behavior is the target.
- Proposed event is one event per matched library entry, with a caption envelope containing multiple matches as an alternative. See architecture for provisional fields and validation.
- Missing timestamps do not trigger audio muting. Estimated timing remains ineligible until uncertainty tolerance is approved.
- Permanent code documentation standard: every new function has a `PURPOSE` comment explaining why it exists, information received, return value, dependencies, and what it must never modify. Comment important object properties and non-obvious logic plainly; avoid redundant comments.
- Every JavaScript example is labeled teaching or executable; includes `// PURPOSE:`, comments important properties, explains input/output where applicable, identifies errors/responsibilities, and uses consistent names/units. Use `/** ... */` documentation and meaningful `//` comments.

## Decisions requiring user approval

- **Storage schema:** preference fields, versioning/migration/default recovery, custom-term representation, concurrent writes.
- **Library taxonomy:** categories, terms, stable IDs, provenance/licensing, phrase limits, update process.
- **Event schema:** per-match or grouped envelope, compatibility/version rules, media identity, event-ID derivation, unknown-property handling.
- **Timing policy:** uncertainty meaning, estimated tolerance, stale freshness window, real-video thresholds.
- **Caption fallback:** mask whole caption, show original, or disable masking when word offsets are missing.
- **Authentication:** whether accounts exist, identity provider, credential/token storage, privacy, security.
- **Synchronization:** opt-in status, conflict/deletion behavior, encryption, authority, offline semantics.
- **Database:** whether Flask/SQLite are used, schema, retention, backup, migrations, data movement.

No proposed contract silently approves a schema. Do not begin account, sync, or database implementation before related decisions are approved.
