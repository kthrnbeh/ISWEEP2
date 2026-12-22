# MVP acceptance criteria

1. With network disabled, user category and custom-term choices persist across extension restarts; invalid stored data recovers to safe defaults with a visible diagnostic.
2. Bundled library entries have stable IDs and categories. Matching is case-insensitive and whole-token based; substrings do not match; contiguous multiword phrases do; punctuation and Unicode cases are covered by tests.
3. Every accepted caption input produces zero or more validated shared events with source/provenance. Missing timing is represented as missing, never guessed as exact.
4. A single controller handles overlapping filter intervals. Tests prove the extension does not unmute a user-muted player, does not re-mute immediately after a user unmute, and restores extension-owned mute after the final interval only when the user has not changed state.
5. Caption rendering can be enabled or disabled independently of muting. Matched spans are masked when reliable; fallback behavior for unavailable spans is configurable and documented.
6. Unsupported YouTube caption layouts fail closed: no invented timing, no player seek, no source-media changes, and a diagnostic that does not include caption text by default.
7. Automated tests use synthetic caption/timing fixtures, including late, duplicated, reordered, overlapping, missing-time, and malformed events. Unit coverage includes matcher, contract validation, storage recovery, controller state, and renderer mapping.
8. Human-voice recordings are used for a documented manual real-video plan across available caption modes. Record observed caption delay, timing granularity, false positives/negatives, and manual mute behavior. Passing one video is not evidence of broad YouTube compatibility.

Release gate: all automated criteria pass; the real-video matrix is completed and limitations are published. No account or synchronization acceptance is implied.
