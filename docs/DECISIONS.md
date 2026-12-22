# Decisions

## Proposed for MVP

- Local-first, offline-capable extension behavior; no account or API dependency.
- Bundled categorized library with stable IDs and user-controlled category selection.
- Pure deterministic whole-token and contiguous-phrase matching.
- Timing is optional and explicitly labeled by source; never present estimates as exact.
- Shared detection event is provisionally one event per matched word-library entry, with a stable event ID, media key, matched text, category/entry identity, and optional video-relative millisecond interval. It is not finalized; see alternatives below.
- One mute controller owns extension mute transitions; caption renderer is independent.
- No skip/seek, original media modification, or production-data migration.

## Approval required before implementation

- **Library/schema**: category taxonomy, term inclusion, provenance/license, custom term format, schema versioning and migration behavior.
- **Account handling**: whether accounts exist at all, identity provider, credentials/token storage, privacy/retention, and security review.
- **Synchronization**: opt-in semantics, conflict resolution, server authority, deletion propagation, encryption, and offline behavior.
- **Future database**: SQLite schema, data retention, backup, migration, and whether any user data leaves the device.
- **Renderer fallback**: whether to mask an entire caption when word spans are unavailable.
- **Event grouping**: choose between one event per matched entry (recommended for simple identity, deduplication, and per-match timing) and one event containing a `matches[]` array (fewer event envelopes, but requires per-match IDs/spans and partial validation rules). A grouped event may be useful if caption observation is the natural unit, but should not blur a single word and multiple matches.
- **Mute timing policy**: choose the maximum acceptable estimated uncertainty and untimed-event freshness window. Proposed safe default is no audio mute without valid video timestamps; exact numeric thresholds remain open pending real-video measurements.
- **Identity/duplicate semantics**: approve stable `mediaKey` source and how adapter derives/reuses `eventId` for repeated caption observations. A duplicate ID with conflicting payload should be ignored and diagnosed.

## Provisional event interface for review

The current recommendation is a flat per-match event with required `schemaVersion`, `eventId`, `mediaKey`, `entryId`, `matchedText`, `categoryId`, `observedAtMs`, and `timingSource`; paired `startVideoMs`/`endVideoMs` and optional `uncertaintyMs` carry timing. All video positions and uncertainty use milliseconds. `timingSource` is `caption`, `estimated`, or `unavailable`. Required fields and rejection rules are specified in `ARCHITECTURE.md`.

The competing design is a caption-level envelope with `matches[]`, where every match has its own entry/category identity and optional span. This saves shared envelope fields but makes per-match duplicate identity, malformed-match isolation, and timing ownership more complex. Recommendation: use one event per matched entry for Bite 1, subject to review; this document does not finalize the schema.

No approval is needed to review or refine these proposed documents. Implementation should wait for the listed product decisions where applicable.
