# Proposed architecture

This is a design proposal, not implemented behavior. All playback positions use **video-relative milliseconds**. `observedAtMs`, where used, is wall-clock epoch milliseconds and must never be confused with video position.

## Data flow

YouTube caption observation → caption/timing adapter → matcher and preferences → candidate per-match detection event → validator/deduplicator → mute controller and independent renderer.

## Component contracts

### Preference store
- **Purpose:** persist local user choices.
- **Input/output:** proposed `load() → preferences + diagnostics`; `save(candidatePreferences) → success or structured error`.
- **Dependencies:** browser `chrome.storage.local` is a candidate; exact storage API/schema need approval. No backend dependency.
- **Must not:** decide matches, control player, or silently overwrite choices.
- **Validation:** validate shape, supported version, size limits, category/entry references; distinguish missing from corrupt data.
- **Failure:** safe defaults plus visible recoverable diagnostic on read failure; report write failure without claiming save.
- **Races/shared state:** options page and extension writes may overwrite each other; define serialization or revision/conflict handling.
- **Independent test:** fake storage for missing, valid, malformed, quota/error, restart persistence, concurrent updates.

### Built-in word library
- **Purpose:** provide bundled categorized terms and stable identities.
- **Input/output:** immutable data consumed by matcher/validator; entries have `entryId`, `categoryId`, canonical term/tokens.
- **Dependencies:** no runtime service; provenance and licensing review.
- **Must not:** contain user-specific choices or fetch terms remotely in MVP.
- **Validation:** unique IDs, non-empty terms, valid category references, bounded phrase length, duplicate review.
- **Failure:** invalid bundle is release-blocking; do not silently skip entries.
- **Races/shared state:** library updates can invalidate in-flight identities; validate against active version.
- **Independent test:** integrity checks and fixtures for IDs, categories, and phrases.

### Word matcher
- **Purpose:** identify selected whole words and contiguous phrases.
- **Input/output:** caption string, active library and preference snapshot → matches with entry/category IDs, exact surface text, and offsets.
- **Dependencies:** library and preferences; no browser/player API.
- **Must not:** schedule muting, modify captions, or infer timing.
- **Validation:** bound text; define Unicode normalization, case folding, token boundaries, punctuation, and overlap behavior.
- **Failure:** invalid input returns structured error, not a silent partial result.
- **Races/shared state:** use one immutable preference snapshot per observation.
- **Independent test:** deterministic cases for terms, substrings, punctuation, Unicode, phrases, overlaps, disabled categories, custom terms.

### YouTube caption/timing adapter
- **Purpose:** isolate supported YouTube observation and map text plus timing evidence.
- **Input/output:** player/caption observations → normalized caption segment, active `mediaKey`, provenance. It must not claim segment interval is a verified word interval.
- **Dependencies:** YouTube page/player structures and browser extension lifecycle; these may change and may not be guaranteed APIs.
- **Must not:** invent word boundaries, change media, or decide mute policy.
- **Validation:** verify active video identity; finite ordered timestamps in video-relative milliseconds; label source, granularity, uncertainty. Segment interval is segment timing only. Word timing is verified only when source provides a word-specific interval and tests confirm it; applying one segment interval to a word is an estimate.
- **Failure:** unsupported layout or missing timestamps yields diagnostics and no fabricated interval. Caption-only processing proceeds only if approved fallback allows it.
- **Races/shared state:** SPA navigation, player replacement, seek, pause, speed, late/duplicate/out-of-order callbacks can invalidate observations; bind identity and reject stale work.
- **Independent test:** synthetic fixtures for supported layouts, segment versus word evidence, seek/navigation races, and timing labels; later real-video checks.

### Detection-event validator and deduplicator
- **Purpose:** enforce the proposed event contract and prevent repeated/stale observations from causing repeated actions.
- **Input/output:** candidate event, active media identity and playback position → accepted, duplicate, stale, or rejected result with reason.
- **Dependencies:** active library/preferences snapshot, current player identity/position, bounded deduplication state.
- **Must not:** repair timestamps, decide preferences, or directly mute/render.
- **Validation:** apply provisional contract below; reject unknown versions, contradictory timing, wrong media, unresolved IDs, or invalid bounds.
- **Failure:** fail closed for audio; report reason without caption text by default.
- **Races/shared state:** scope deduplication by media and reset/rotate on navigation; expiry and conflicting duplicate handling need review.
- **Independent test:** table cases with fake clock/player for valid, missing, malformed, duplicate, stale, wrong-media, reordered events.

### Provisional shared detection-event contract

Not approved or finalized. Recommendation: one event per matched library entry. Two matching entries in a caption produce two events; a multiword phrase represented by one entry produces one event. Alternative: one caption-level envelope with multiple match objects, described in `DECISIONS.md`.

| Property | Required? | Proposed meaning |
| --- | --- | --- |
| `schemaVersion` | Yes | Positive integer; reject unknown versions. |
| `eventId` | Yes | Stable unique occurrence identity; repeat observations of same media occurrence and entry reuse it. |
| `mediaKey` | Yes | Video identity from adapter, likely YouTube video ID; must equal active player; no account identity. |
| `entryId` | Yes | Selected library/custom entry identity. |
| `categoryId` | Yes | Category identity resolved from active entry. |
| `matchedText` | Yes | Exact bounded surface text; avoid logging by default. |
| `observedAtMs` | Yes | Wall-clock epoch milliseconds for diagnostics only. |
| `startVideoMs`, `endVideoMs` | Optional pair | Video-relative milliseconds; both finite, nonnegative, end greater than start. |
| `timingSource` | Yes | Proposed values: `word-caption`, `segment-caption`, `estimated`, `unavailable`; identifies evidence granularity. |
| `uncertaintyMs` | Optional | Nonnegative finite uncertainty bound; required for estimated timing if estimation is retained. Caption-source guarantees need confirmation. |

Invalid input: missing required fields; empty/oversized IDs/text; unknown version; non-finite/negative values; one endpoint only; zero/reversed interval; unavailable timing with endpoints; estimated timing without uncertainty; unresolved/mismatched media, entry, or category; unsupported source. Reject without coercion or inference. Unknown optional properties should be ignored only if version policy explicitly permits it; otherwise reject. This compatibility choice is open.

Duplicate IDs are idempotent and cannot start another mute. Same ID with different payload is ignored and diagnosed. Discard wrong-media events, intervals already ended at current video position, and untimed observations older than a yet-to-be-approved freshness window. A segment timestamp is not a word timestamp. Missing timestamps prohibit audio muting. Estimated timing can mute only within an approved uncertainty tolerance and while actionable; threshold remains open.

### Mute controller
- **Purpose:** sole owner of extension-initiated mute intervals.
- **Input/output:** accepted current-media actionable timed events plus player state → mute/unmute transitions and diagnostics.
- **Dependencies:** player mute state and position; validator output.
- **Must not:** unmute a viewer-muted player, allow multiple modules to write mute state, or mute from missing/untimed events.
- **Validation:** recheck media identity and freshness at action time; serialize ownership transitions.
- **Failure:** if ownership is uncertain, do not unmute; report uncertainty.
- **Races/shared state:** overlapping intervals, user mute/unmute, pause, seek, speed, player replacement, timer drift; track extension ownership separately from observed player state.
- **Independent test:** fake player/clock for overlaps, manual changes, pause/seek/speed, delayed callbacks, navigation.

### Caption renderer
- **Purpose:** show clean overlay masking selected text independently from audio.
- **Input/output:** caption text, match offsets, timing evidence, preferences → overlay or no-op.
- **Dependencies:** page DOM/player layout and approved fallback policy.
- **Must not:** control audio, alter media, or claim word accuracy from segment-only timing.
- **Validation:** offsets map to current text; ignore stale media/caption updates; review accessible text and layout bounds.
- **Failure:** remove stale overlay and use approved fallback (open decision); report unsupported rendering without breaking playback.
- **Races/shared state:** YouTube rerenders, caption language changes, fullscreen/layout changes, delayed matches can detach/misalign overlay.
- **Independent test:** DOM fixtures for exact spans, changed text, missing offsets, rerender, language change, disabled renderer.

### Optional future backend
- **Purpose:** possibly support opt-in account and preference sync after MVP.
- **Input/output:** only after approval, validated authenticated requests → responses; no API contract approved.
- **Dependencies:** Flask/SQLite are candidates only and require separate approval.
- **Must not:** be required for local MVP or receive data before consent/privacy design.
- **Validation:** future API/schema/auth/security requirements need a separate blueprint.
- **Failure:** local behavior remains available offline; sync errors cannot erase local settings.
- **Races/shared state:** multi-device conflict, deletion, retries, migrations, stale writes unresolved.
- **Independent test:** none until approved; future contract/threat-model tests required first.

## Validation test plan (not executable tests)

Cover valid word timing; valid segment-only timing (not verified word timing); missing required fields or one timestamp endpoint; malformed/non-finite/negative/reversed values; duplicate same and conflicting payload; stale ended interval; wrong media; unavailable timing; and estimated timing on both sides of a proposed uncertainty threshold. Assert invalid, stale, and duplicate events cause no additional audio action. No framework or dependency is selected.
