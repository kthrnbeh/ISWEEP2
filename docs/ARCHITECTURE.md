# Proposed architecture

## Data flow

YouTube caption observation → caption/timing adapter → normalized detection input → matcher and local preferences → shared detection event → one mute controller and independent caption renderer.

### Components and proposed interfaces

- **Local preference store**: owns versioned user selections, category enablement, custom terms, and renderer/muting options. Interface: `load(): Promise<Preferences>` and `save(next): Promise<void>`. Validate shape/version; on unavailable or corrupt storage use documented defaults and surface a recoverable diagnostic. Never silently discard a manual player mute.
- **Built-in categorized word library**: immutable, bundled data with stable category and entry IDs, canonical text, and phrase tokens. No user data or network fetch. Review provenance, licensing, and sensitive-term inclusion before shipping.
- **Whole-word and phrase matcher**: pure deterministic function `match(text, library, preferences): Match[]`. Normalize Unicode and case consistently; use token boundaries so substrings do not match; phrases match contiguous token sequences. Return category and matched entry IDs, not player actions.
- **Caption/timing adapter**: translates supported YouTube caption observations into normalized text plus source time bounds and confidence/provenance. Keep YouTube-specific DOM/API assumptions here; missing or changing caption structures yield no event and a diagnostic, not fabricated timing.
- **Shared detection-event contract**: `{schemaVersion, eventId, mediaKey?, observedAtMs, text, source, confidence?, matches:[{entryId,categoryId,span?}], timing:{startMs?,endMs?,basis}}`. `basis` distinguishes observed caption timing from estimated timing. Validate finite, ordered times and bounded text. Consumers must tolerate absent timing.
- **One mute controller**: sole owner of extension-initiated mute intervals. Reconcile overlapping intervals, restore only the state it owns, and observe user changes. If the user manually mutes during a filter interval, do not unmute at interval end; if user unmutes, do not immediately re-mute based on stale ownership. Use generation/ownership state and explicit tests.
- **Independent caption renderer**: draws a clean overlay from caption text and match spans; does not control audio or alter YouTube's original captions. If spans or timing are unavailable, mask the whole caption only when user policy allows; otherwise show original captions and report unsupported timing.

## Boundaries and errors

Matcher and event validation are platform-independent. Adapter owns player discovery and timing uncertainty. Store owns persistence only. Controller owns audio state only. Renderer owns presentation only. Errors are contained at each boundary and emitted as structured diagnostics without caption content by default. No network calls in MVP. No event should cause skip/seek or media modification.

## Optional future services

A Flask API and SQLite database may later support opt-in accounts and synchronization. They are outside MVP and require approval of identity, threat model, retention, conflict resolution, schema migration, and consent. Local behavior must remain usable when offline or the service is unavailable.
