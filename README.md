# ISWEEP2 Project Blueprint

This is the only project record. Keep the current blueprint, requirements, lessons, tests, and decisions here; update this README when a decision changes.

## 1. Mission and Golden Rule

### Mission

Build a local-first YouTube browser extension that can mute selected words or phrases and mask matching caption text while leaving original media unchanged.

### Golden Rule

ISWEEP2 must not take control away from the viewer. In particular, extension muting must never erase a manual mute choice. Detection describes what matched; it never directly controls playback. Exactly one future mute controller may apply eligible mute intervals.

## 2. Lessons from ISweep 1

ISweep 1 is a reference for requirements and lessons only. Do not modify it or copy its code or large architecture.

### Public source facts verified from accessible material

- The public `main` README describes a website prototype, browser extension, and Flask-style backend, including account/preferences/event flows and a YouTube smoke-test procedure.
- The README describes website preferences in `localStorage`, extension preferences in browser storage, backend preference routes, and a local fallback concept. Website `localStorage` and extension `chrome.storage.local` are separate stores; changes do not synchronize automatically.
- Public Git refs include `main`, `development`, and fix branches. This confirms multiple branches exist, not that a particular local checkout matches them.
- The README event example has text/confidence and backend decisions, but does not specify proven word-level video timing or detailed event identity.

These are documentation facts, not proof that the described features work. A source-level comparison of both branches and their website, extension, Flask routes/models, word libraries, and tests remains incomplete; retain exact file/commit evidence before making code-level claims.

### User-reported observations, not independently reproduced here

- The selected-word list appeared empty in Chrome.
- Captions-only and word-mute controls/settings were separate and could be confused.
- Caption display regressions occurred.
- Unit tests passed while real-video word muting failed.
- Multiple checkouts and branch confusion obscured which code was tested.
- Caption timing did not reliably establish word-specific timing.

Record branch/commit, checkout path, browser version, video, and reproduction steps for future verification.

### ISWEEP2 responses

- Begin with extension-local preferences; backend-dependent synchronization adds connectivity, identity, and conflict risks.
- Keep captions-only presentation and word muting separately configurable and test their combined states.
- Distinguish caption-segment timing from verified word timing. Never call a segment interval a verified word interval.
- Combine deterministic synthetic tests with real-video integration tests. Unit tests alone cannot establish YouTube behavior.
- Record repository root, branch, commit, extension load path, and test target in each real-video report.

## 3. Architecture and Component Responsibilities

### Proposed flow

YouTube caption source → caption/timing adapter → source caption observation → matcher using one preference snapshot → one detection event per matched word or phrase occurrence → event validation/deduplication → independent renderer and, later, the sole mute controller.

All playback positions use **video-relative milliseconds**. `observedAtMs` is wall-clock epoch milliseconds for diagnostics only. It is not a playback position.

### Components

| Component | Responsibility and boundary |
| --- | --- |
| Preference store | Persist local preferences. Proposed browser storage is `chrome.storage.local`; exact API/schema and concurrent-write policy remain open. Validate data; read failure returns safe defaults with a diagnostic, write failure must not claim success. Never match or control playback. Test with fake storage, corruption, restart, quota/error, and concurrent writes. |
| Built-in word library | Provide immutable bundled entries with stable entry/category IDs and canonical words/phrases. No remote fetch or user data in MVP. Invalid IDs, terms, categories, duplicates, or provenance are release-blocking. Test library integrity independently. |
| Matcher | Pure deterministic whole-token and contiguous-phrase matching from caption text, library, and preference snapshot to match identities, exact surface text, and text offsets. Never infer timing or control playback. Define Unicode, punctuation, overlap, and text-size rules. Test terms, substrings, punctuation, Unicode, phrases, overlaps, and disabled categories. |
| YouTube caption/timing adapter | Isolate page/player observation and emit caption text, media identity, and timing evidence. Do not invent word timing or mutate media. Unsupported structures yield a diagnostic and no fabricated timing. Handle SPA navigation, player replacement, seek, pause, speed, and late/out-of-order callbacks. Test with synthetic fixtures, then real YouTube. |
| Contract validator/deduplicator | Validate observation/event shape, identity, timing, freshness, and duplicates; return accepted/duplicate/stale/rejected plus a structured reason. Do not repair data or control playback. Scope deduplication by media. Test with fake player/clock and malformed, duplicate, stale, and reordered inputs. |
| Mute controller (future) | Be the only module that applies extension mute intervals. Consume accepted, current-media, actionable timed detections. Track extension ownership separately from player state. Never mute from missing timestamps, unmute a viewer-muted player, or re-mute immediately after user unmute. Test overlap, manual changes, pause, seek, speed, delayed callbacks, and navigation using fake player/clock and real video. |
| Caption renderer | Independently render clean masked captions using current text and match offsets. Never control audio, alter source media, or claim word-level accuracy from segment timing. Stale DOM/text/layout updates must not leave a stale overlay. Whole-caption/missing-span fallback is an approval question. Test mapping, rerenders, missing offsets, language/layout changes, and disable state. |
| Optional future backend | Flask/SQLite are candidates only, outside MVP and requiring approval. Must not be required for offline local behavior or receive user data before consent/privacy design. Future API, account, retention, migration, and conflict tests require separate blueprint. |

### Cross-component failure and race rules

Use an immutable preference snapshot for each match operation. Bind each observation and detection to the active media identity. Recheck identity and timing immediately before any future mute transition. Handle duplicate/late callbacks idempotently. When ownership or timing is uncertain, fail closed for audio and report a structured diagnostic without caption text by default. YouTube structures can change; support claims must name tested layouts and limitations.

## 4. Proposed Data Contracts

These contracts are proposals, not approved or finalized schemas. Detection events describe matches only; they do not issue actions. The recommendation is one event per matched word or phrase occurrence. Multiple occurrences in one caption create multiple events; repeated delivery of the same occurrence reuses its identity. A multiword phrase represented as one matched entry/span is one event.

### Source caption observation

One record describes one caption occurrence as observed by the adapter, before matching.

| Field | Required? | Proposed meaning |
| --- | --- | --- |
| `schemaVersion` | Yes | Positive integer; reject unsupported versions. |
| `observationId` | Yes | Stable identity for this source caption occurrence; repeat delivery reuses it. Exact derivation is open. |
| `mediaKey` | Yes | Stable video identity, likely YouTube video ID; must match the active player. Never an account identity. |
| `observedAtMs` | Yes | Wall-clock epoch milliseconds for diagnostics/order only. |
| `captionText` | Yes | Bounded original observed text, before matching; avoid logging by default. |
| `startVideoMs`, `endVideoMs` | Optional pair | Video-relative caption-segment bounds. Both must be finite, nonnegative, and end greater than start. These are not automatically word bounds. |
| `timingSource` | Yes | Proposed `caption`, `estimated`, or `unavailable`; `unavailable` means no endpoints. |
| `uncertaintyMs` | Optional | Nonnegative finite segment uncertainty when known; required for estimated timing if retained. Meaning for source-provided timing remains to be confirmed. |
| `languageTag` | Optional | Validated caption language when available. |

Reject missing required fields, empty/oversized IDs or text, unsupported versions/sources, malformed timing pairs, non-finite/negative values, contradictory timing, or media mismatch. Do not coerce or infer. Duplicate observation ID is idempotent; conflicting payload under the same ID is ignored and diagnosed. Stale prior-media observations are discarded. Segment timing already ended is not actionable for audio; renderer freshness is a separate policy. Missing timing is explicit as unavailable.

### Matched-word detection event

One record links to one source observation and one matched occurrence.

| Field | Required? | Proposed meaning |
| --- | --- | --- |
| `schemaVersion` | Yes | Positive integer; reject unsupported versions. |
| `eventId` | Yes | Stable occurrence identity derived from media, observation, entry, and occurrence span or equivalent stable source facts. Exact derivation is open. |
| `observationId` | Yes | Source caption observation that supplied the text. |
| `mediaKey` | Yes | Must agree with observation and active player. |
| `entryId`, `categoryId` | Yes | Selected matched library/custom entry and its resolved category. |
| `matchedText` | Yes | Exact bounded surface text for this occurrence; avoid logging by default. |
| `observedAtMs` | Yes | Wall-clock epoch milliseconds only. |
| `startVideoMs`, `endVideoMs` | Optional pair | Video-relative bounds for the occurrence. Segment-derived bounds remain segment-level evidence, not verified word timing. |
| `timingSource` | Yes | Proposed `word-caption`, `segment-caption`, `estimated`, or `unavailable`. Unavailable means no endpoints. |
| `uncertaintyMs` | Optional | Nonnegative finite bound. Estimated timing requires it if estimation is retained; acceptable tolerance is open. |

Reject missing/empty/oversized required values; unknown versions/sources; non-finite/negative values; one endpoint only; zero/reversed intervals; unavailable timing with endpoints; estimated timing without required uncertainty; or unresolved/mismatched media, observation, entry, or category. Do not repair timestamps. A duplicate `eventId` cannot cause another action; conflicting payload with the same ID is ignored and diagnosed. Discard wrong-media events, intervals already ended at current video position, and untimed events beyond an unapproved freshness window. Missing timestamps prohibit audio muting. Estimated timing may reach the future mute controller only if an approved uncertainty tolerance is met and the interval remains actionable.

### Timing evidence rule

Caption segment timestamps describe the segment. Verified word timestamps require source-provided word-specific bounds and tests confirming their mapping. Reusing a segment interval for a word is an estimate, not verified word timing. No audio mute is allowed without valid occurrence timestamps.

### Contract tests (future; not implemented)

- Observation: valid timed segment; valid unavailable timing; missing required field; malformed pair/value; duplicate same payload; conflicting duplicate; stale prior-media; ended segment.
- Detection: one word; one phrase; two matches from one observation yielding two events; same occurrence replay retaining ID; verified word timing; segment-only timing; unavailable timing; missing/invalid field; conflicting duplicate; stale/wrong media; estimated timing on both sides of a future threshold.
- Assert validation never controls playback and invalid, duplicate, stale, or untimed events never produce a mute request. No test framework is selected.

## 5. Local Word Library and Preference Storage

The local-first MVP proposes an immutable bundled categorized library and extension-local preferences. Each library entry needs stable identity, category, and canonical word/phrase data. Selection and custom terms (if approved) live in local preference storage, not the library bundle. Website `localStorage` is separate from extension `chrome.storage.local`; no automatic synchronization is assumed. There is no backend dependency in MVP.

### Minimal format proposal (not approved)

The following is a design proposal for review, not a finalized storage schema. Version `1` is an experiment format only. The sample IDs `apple` and `orange` are test examples, not product defaults.

```json
{
  "schemaVersion": 1,
  "filteringEnabled": true,
  "selectedWordIds": ["apple", "orange"],
  "captionMaskingEnabled": true,
  "selectedWordAudioMuteEnabled": false
}
```

Proposed meanings: `selectedWordIds` stores stable IDs rather than display text; the two presentation/action flags are independent. Empty selections are valid. Filtering disabled means no selected-word action, even if saved IDs and individual feature choices remain present. The proof of concept validates known field types, preserves unknown unrelated properties during updates, and reports storage failures. Stored IDs must already be non-empty, lowercase, trimmed strings with no duplicates; invalid records are rejected and left untouched. New IDs supplied to the experiment may be normalized before saving.

Category selection and custom terms are **excluded** from this first preference contract because their value shapes and behavior are not defined. Add them only with an approved schema/version change; do not use shallow placeholder arrays as if they were validated settings.

### Concurrent preference changes

The experiment's plain read-modify-write operation can lose updates: two callers can read the same object, change different fields, then each write a full object; the later write erases the earlier caller's change. The proposed production boundary is one authoritative service-worker-owned writer. UI/content contexts send change requests to that writer; it serializes reads, validation, and writes so each operation sees the previous completed update. The experiment contains an in-process serialized-writer proof only. It does not create a service worker and cannot coordinate multiple independent writer instances or extension contexts.

Open choices include preference properties/versioning/migration, custom-term shape, category taxonomy and term provenance/license, concurrent write behavior, corruption/default behavior details, and whether custom entries share built-in IDs. No storage schema or term taxonomy is finalized.

## 6. Development Milestones

1. **Blueprint review:** approve open product choices and contracts before dependent implementation.
2. **Extension foundation and local preferences:** minimal extension shell and persistence/recovery.
3. **Library and matcher:** validate a small library; implement pure matching and deterministic tests.
4. **Caption adapter and contracts:** map supported observations; validate identity/timing; explicitly label segment versus word evidence.
5. **Mute controller:** one owner, fake-player state tests, manual mute protection.
6. **Independent caption renderer:** fixture alignment and approved missing-span behavior.
7. **Integration evidence:** synthetic suite plus real-video matrix; publish pass/fail/unverified and limitations.
8. **Possible later service phase:** only after separate approval for account, authentication, sync, API, and database design.

Each checkpoint should be a small reviewable change with a before/after explanation, tests, failure behavior, and recorded limits. Do not add dependencies without explaining their purpose and why platform APIs are insufficient.

## 7. Testing and Measurable Acceptance Criteria

These are candidate gates, not guaranteed capabilities. **Pass** meets criteria for all required runs; **fail** violates a criterion; **unverified** means evidence is missing, incompatible, or too small. Keep synthetic tests for repeatability and real-video testing for end-to-end behavior.

### Measurement protocol

Use human-voice clips on real YouTube. Record manually reviewed reference word start/end, adapter timing, player mute transitions, and visible mask timing, all playback positions in video-relative milliseconds. Test at least 30 selected occurrences across at least 3 videos and available caption modes, plus 10 non-selected control words per video; test normal and at least one altered playback speed. Record browser/version, video ID, caption mode/language, speed, checkout root/branch/commit, extension load path, and method. Report every observation, median, p95, worst case, misses, false positives, unavailable timing, and keep a timestamped log or recording. This exploratory sample does not prove broad compatibility.

| Area | Candidate criterion | Pass/fail evidence |
| --- | --- | --- |
| Local preferences | 20/20 save/reload cycles retain categories, terms, and independent caption/mute settings offline; malformed data recovers with diagnostic and no crash. | Automated storage tests plus browser restart; any valid preference loss fails. |
| Matching | 100% expected results on reviewed whole-token, phrase, punctuation, Unicode, overlap, and disabled-category fixtures; zero substring false matches. | Deterministic suite; missing suite is unverified. |
| Caption masking | 100% correct supported fixture mappings and zero stale masks after text/media changes; exploratory real-video alignment median ≤150 ms and p95 ≤300 ms from reference onset. | DOM tests and real-video log; unsupported layouts reported separately. |
| Verified word timing | Only source-provided word-specific intervals count as verified. Candidate: ≥90% of supported words have absolute start/end error ≤150 ms. | Compare to manually reviewed reference; report estimated/unavailable separately. Segment timing never counts as verified word timing. |
| Audio mute start/end | Candidate absolute error median ≤150 ms and p95 ≤300 ms independently for start and end on verified-timing events. | Compare player transition timestamps to reference; report endpoints independently. |
| Unnecessary audio mute | Zero mutes for non-selected controls, stale events, or wrong-video events. | Player transition log; any such mute fails. |
| Manual mute protection | Respect 100% of at least 10 manual mute and 10 manual unmute interventions during active/inactive windows; never clear user mute or immediately re-mute from stale state. | Fake-player tests plus real player; any violation fails. |
| Pause, seek, speed | 100% synthetic scheduling cases correct for pause/resume, forward/back seek, and speed changes; log real-video deviations. | Fake player/clock and real-video runs; untested action is unverified. |
| Reload/navigation | Across 10 reloads and 10 SPA video navigations, no old-media event mutes the new video and no stale overlay remains. | Lifecycle fixtures and browser runs; any cross-media action fails. |
| Offline | Matching, preferences, rendering, and mute decisions require zero network/API requests after extension load. | Network log and tests; any required service dependency fails. |
| Real YouTube | Complete matrix for 3 videos, supported caption modes, and 30 selected occurrences; publish per-mode status and limitations. | Evidence includes checkout and video/browser metadata. Missing entries are unverified; one clip is insufficient. |

Missing timestamps prohibit audio muting. Caption masking follows separately approved fallback. Estimated timing stays ineligible for audio until uncertainty tolerance is approved. Release requires all automated criteria to pass, the real-video matrix to be published, and no manual-mute or unnecessary-mute failure. Failed/unverified timing claims must be stated as limitations.

## 8. Developer Learning Plan

ChatGPT teaches concepts and gives exercises. Each lesson follows: understand component; define input/output; identify dependencies/risks; predict behavior; implement one small feature; test and review.

1. **Preference store:** extension storage versus website `localStorage`; load/save and errors; corruption/concurrency; predict outcomes; implement one setting; test restart/recovery.
2. **Word library:** stable IDs/categories; entry/library contract; taxonomy/provenance/duplicates; predict invalid data; validate a tiny fixture; review integrity.
3. **Matcher:** tokens/phrases; text/library/preferences contract; Unicode/punctuation/overlap; predict examples; implement whole-token matching; test false positives/negatives.
4. **Caption adapter:** caption observation and timing granularity; normalized segment contract; YouTube/navigation/late-callback risks; predict missing/segment timing; map one fixture; review evidence labels.
5. **Event validator:** identity/version/timing; candidate-to-result contract; malformed/duplicate/stale risks; predict cases; implement required-field validation; review tests and contract.
6. **Mute controller:** sole ownership; timed event/player contract; user changes/overlap/pause/seek/speed; predict transitions; implement one fake-player interval; test intent protection.
7. **Caption renderer:** overlay separate from audio; caption/match/preferences contract; DOM/accessibility/fallback risks; predict changed-text result; mask one fixture span; test rerender/missing span.
8. **Integration:** limits of synthetic tests; evidence-log contract; browser/caption/speed/checkout risks; predict recording timing; create checklist; run matrix and label pass/fail/unverified.

### Permanent code documentation standard

For every new function, add a `PURPOSE` comment explaining why it exists, what information it receives, what it returns, what it depends on, and what it must never modify. Comment important object properties and non-obvious logic in plain English; avoid misleading or redundant comments. Every JavaScript example must be labeled teaching or executable, include `// PURPOSE:`, comment important properties, explain input/output where relevant, identify errors and responsibilities, and use consistent names and timing units. Use `/** ... */` documentation and meaningful `//` comments. This README contains no JavaScript example because no executable contract has been approved.

## 9. Technical Decisions and Unresolved Questions

### Approved guiding principles

- Start ISWEEP2 from scratch; do not modify or copy ISweep 1.
- Preserve original media and manual mute intent.
- Local-first MVP; backend is not required.
- Detection does not control playback; exactly one future mute controller owns mute transitions.
- Video positions use video-relative milliseconds; segment timing is not verified word timing.
- Synthetic and real-video integration tests are both necessary.
- Documentation precedes implementation; dependency purpose must be explained.

### Proposals, not final decisions

- Extension-first sequence and component boundaries in this README.
- Separate source caption observations from per-occurrence detection events.
- Required/optional event fields and validation rules above.
- No audio muting from unavailable timestamps; estimated timing requires an approved uncertainty limit.

### Decisions requiring review/approval

- **Storage schema:** production fields/versioning/migration and first-use defaults. The experiment format is not approved for production.
- **Invalid saved records:** current experiment rejects invalid data and does not delete or silently normalize it; production recovery/export/repair UX needs approval.
- **Reserved settings:** recommendation is to exclude category selection and custom terms from the first production contract, then add them only after their schemas and migration are approved.
- **Writer ownership:** proposed production approach is one service-worker-owned serialized writer; message protocol, worker lifecycle, and failure recovery remain to be designed.
- **Preference behavior:** whether filtering is a master switch for both independent features; exact category/custom-term structures; unknown-property compatibility; and default values on first use.
- **Library taxonomy:** categories, included terms, stable IDs, provenance/licensing, phrase limits/update process.
- **Event contracts:** exact fields/versions, stable observation/event ID derivation, media identity source, unknown-property policy, and whether additional grouping is needed.
- **Timing policy:** meaning of uncertainty, estimated-timing tolerance, stale-event freshness window, and candidate acceptance thresholds after measurements.
- **Caption fallback:** mask the whole caption, show original, or disable masking when word offsets are absent.
- **Authentication:** whether accounts exist, identity provider, credential/token storage, privacy/retention/security.
- **Synchronization:** opt-in behavior, conflict/deletion handling, encryption, server authority, offline semantics.
- **Database/backend:** whether Flask/SQLite are used, schema, retention, backup, migration, and whether data leaves the device.

No account, authentication, sync, or database implementation is authorized by these proposals.

## 10. Current Project Status

Only this planning record exists. The extension, website, API, database, matcher, mute controller, and renderer are not implemented. No runtime dependencies have been selected or installed. The local development folder is the ISWEEP2 checkout; the configured GitHub repository is `https://github.com/kthrnbeh/ISWEEP2`. ISweep 1 is reference-only. No runtime code or packages were added, and no commit or push was made.
