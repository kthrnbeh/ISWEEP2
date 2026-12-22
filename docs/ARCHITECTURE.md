# Proposed architecture

## Data flow

YouTube caption observation → caption/timing adapter → normalized detection input → matcher and local preferences → shared detection event → one mute controller and independent caption renderer.

### Components and proposed interfaces

- **Local preference store**: owns versioned user selections, category enablement, custom terms, and renderer/muting options. Interface: `load(): Promise<Preferences>` and `save(next): Promise<void>`. Validate shape/version; on unavailable or corrupt storage use documented defaults and surface a recoverable diagnostic. Never silently discard a manual player mute.
- **Built-in categorized word library**: immutable, bundled data with stable category and entry IDs, canonical text, and phrase tokens. No user data or network fetch. Review provenance, licensing, and sensitive-term inclusion before shipping.
- **Whole-word and phrase matcher**: pure deterministic function `match(text, library, preferences): Match[]`. Normalize Unicode and case consistently; use token boundaries so substrings do not match; phrases match contiguous token sequences. Return category and matched entry IDs, not player actions.
- **Caption/timing adapter**: translates supported YouTube caption observations into normalized text plus source time bounds and confidence/provenance. Keep YouTube-specific DOM/API assumptions here; missing or changing caption structures yield no event and a diagnostic, not fabricated timing.
- **Shared detection-event contract (proposal, not approved)**: one event represents one matched word-library entry. Multiple matching entries produce multiple events, even when they overlap in the same caption. This keeps entry identity and each time span unambiguous; a future grouped-envelope option is described in `DECISIONS.md`.

  | Property | Required? | Meaning and validation |
  | --- | --- | --- |
  | `schemaVersion` | Yes | Positive integer contract version. Unknown versions are rejected, not guessed. |
  | `eventId` | Yes | Unique string for this detection occurrence. Repeated observation of the same caption occurrence and entry must reuse the ID; a genuinely new occurrence gets a new ID. |
  | `mediaKey` | Yes | Stable video identity from the adapter, preferably YouTube video ID, without a user/account identifier. Missing identity means no mute event. |
  | `entryId` | Yes | Stable selected library/custom-entry identity that matched. Must resolve in the active library/preferences. |
  | `matchedText` | Yes | Exact matched surface text from the caption, bounded in length and not normalized away. Do not log by default. |
  | `categoryId` | Yes | Stable category identity associated with the selected entry. |
  | `observedAtMs` | Yes | Client observation time in Unix epoch milliseconds; finite nonnegative number. Used for diagnostics/order, not video scheduling. |
  | `startVideoMs`, `endVideoMs` | Optional pair | Video-relative interval in milliseconds. Both must be present together, finite, nonnegative, and `endVideoMs > startVideoMs`. |
  | `timingSource` | Yes | `caption`, `estimated`, or `unavailable`; describes how interval timing was obtained. `unavailable` requires omitted start/end values. |
  | `uncertaintyMs` | Optional | Nonnegative finite bound in milliseconds when known. Required for `estimated`; omitted for `unavailable`. For caption timing, include only if source exposes a bound. |

  Invalid input includes unknown schema versions, empty/oversized identifiers or text, non-finite/negative values, mismatched timestamp pairs, reversed/zero-length intervals, contradictory timing source and timestamps, unresolved entry/category identity, or a media identity that differs from the active player. Reject the event with a structured reason; do not coerce, clamp, or infer timestamps. Duplicate IDs are idempotent and must not create a second mute. Events for a previous media key are discarded. Stale events are discarded when their end is already past, or when an untimed event's observation is older than the controller's configured freshness window; the window must be documented and tested. A timestamped event with estimated uncertainty is eligible for audio only if the interval is still actionable and the uncertainty is within the approved mute tolerance. With missing timestamps, do not schedule audio muting; caption masking may still use matched text only if its separate fallback policy allows it.
- **One mute controller**: sole owner of extension-initiated mute intervals. Reconcile overlapping intervals, restore only the state it owns, and observe user changes. If the user manually mutes during a filter interval, do not unmute at interval end; if user unmutes, do not immediately re-mute based on stale ownership. Use generation/ownership state and explicit tests.
- **Independent caption renderer**: draws a clean overlay from caption text and match spans; does not control audio or alter YouTube's original captions. If spans or timing are unavailable, mask the whole caption only when user policy allows; otherwise show original captions and report unsupported timing.

## Boundaries and errors

Matcher and event validation are platform-independent. Adapter owns player discovery and timing uncertainty. Store owns persistence only. Controller owns audio state only. Renderer owns presentation only. Errors are contained at each boundary and emitted as structured diagnostics without caption content by default. No network calls in MVP. No event should cause skip/seek or media modification.

## Contract validation test plan

Use table-driven unit cases against the pure validator, with a fake clock and player identity. No test framework or dependency is selected here.

| Case | Input variation | Expected result |
| --- | --- | --- |
| Valid observed timing | Complete required fields, matching active `mediaKey`, ordered caption interval | Accept once; controller receives interval. |
| Valid unavailable timing | `timingSource: unavailable`, no timestamps | Accept for renderer policy; audio controller receives no mute interval. |
| Missing required field | Omit each required property in turn | Reject with field-specific reason; no consumer side effect. |
| Malformed timing | One endpoint only, NaN/infinity, negative, equal/reversed endpoints, or `estimated` without uncertainty | Reject; do not repair values. |
| Duplicate | Submit same `eventId` twice, including changed payload on second submission | First accepted; second ignored as duplicate and diagnosed if payload conflicts. |
| Stale | Interval ends before fake current video time; stale untimed observation; event from prior media | Discard without mute; report stale/media mismatch reason. |
| Boundary uncertainty | Estimated interval within and beyond the proposed tolerance | Before implementation, product must choose tolerance; tests must assert accepted/rejected behavior on both sides. |

Responsibilities: adapter creates candidate events and labels provenance; validator rejects malformed contracts; deduplicator/controller drops duplicate and stale events; mute controller alone schedules audio; renderer independently decides visual fallback. These are plans, not executable tests.

## Optional future services

A Flask API and SQLite database may later support opt-in accounts and synchronization. They are outside MVP and require approval of identity, threat model, retention, conflict resolution, schema migration, and consent. Local behavior must remain usable when offline or the service is unavailable.
