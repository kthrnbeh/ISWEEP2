# ISweep 1 lessons

## Evidence inspected

The public `main` README describes a monorepo with a prototype website, browser extension, and Flask-style backend; localStorage preferences; backend `/event` decisions; local fallback; SQLite; and a smoke-test flow. The public repository advertises `main` and has separate development/fix branches visible through Git refs. A full branch-by-branch source audit was not possible from the supplied local checkout, which contains only ISWEEP2's empty Git metadata. Treat code-level details below as unverified until the source branches are inspected directly.

## What appears useful

- Product goal of changing playback without editing original media.
- Local fallback when a service is unavailable.
- Deterministic event-to-decision thinking and a real-video smoke-test checklist.
- Separating extension, website, and backend responsibilities as a learning aid.

## What failed or is risky

- The README's simple text/confidence event omits timing, provenance, schema version, and identity safeguards needed for reliable word-level actions.
- Treating a backend as the decision brain adds latency and availability coupling to a task that can start locally.
- Multiple surfaces and account flows expand scope before selected-word matching and mute ownership are proven.
- Caption observation does not guarantee accurate word timestamps; phrase matches and caption updates can arrive late or as whole lines.
- Mute intervals can overwrite a viewer's manual mute state unless one controller owns filter transitions and tracks user changes.

## Unverified

Exact behavior and test coverage of main and development branches; current website implementation; extension caption selectors and timing source; Flask routes/authentication; word-library provenance and matching rules; models/migrations; synthetic and human-voice recordings; and whether manual mute state is preserved. No claim of successful end-to-end behavior is made from README instructions alone.

## Preserve

Local fallback, deterministic matching, original-media immutability, explicit user preferences, synthetic plus real-video testing, and short auditable event-to-action paths. Rebuild these concepts with small ISWEEP2-specific interfaces; do not port large files or architecture.
