# Learning roadmap

ChatGPT provides explanations and exercises, asks the learner to predict behavior, then reviews the implementation and evidence. Every lesson follows: (1) understand component; (2) define input/output; (3) identify dependencies/risks; (4) predict behavior; (5) implement one small feature; (6) test and review.

## Lesson 1 — Preference store
1. Understand extension local storage versus website `localStorage`.
2. Define load/save inputs, outputs, defaults, structured errors.
3. Identify API, malformed data, quota, and concurrent-write risks.
4. Predict missing, corrupt, and valid setting outcomes.
5. Implement loading defaults and one preference field.
6. Test restart persistence/recovery; review before/after behavior.

## Lesson 2 — Word library
1. Understand stable IDs, categories, and canonical terms.
2. Define entry input and matcher-facing library output.
3. Identify taxonomy, provenance, duplicate, and licensing risks.
4. Predict duplicate-ID and invalid-category validation.
5. Implement validation for a tiny fixture library.
6. Test valid/invalid fixtures; review before scaling data.

## Lesson 3 — Matcher
1. Understand token boundaries, phrases, normalized comparison.
2. Define text/library/preferences input and match-list output.
3. Identify Unicode, punctuation, overlap, and snapshot risks.
4. Predict results for example sentences.
5. Implement whole-token matching in a pure function.
6. Test fixed cases and review false positives/negatives.

## Lesson 4 — Caption/timing adapter
1. Understand caption observation and segment versus word timing.
2. Define observation input and normalized segment output/provenance.
3. Identify YouTube layout, navigation, late callback, timing risks.
4. Predict missing and segment-only timestamp behavior.
5. Map one synthetic supported observation.
6. Test supported/unsupported fixtures; review evidence labels.

## Lesson 5 — Event contract/validator
1. Understand schema, identity, duplicate, and stale handling.
2. Define candidate input and accepted/rejected result output.
3. Identify version, timestamp, media, and deduplication risks.
4. Predict valid/missing/malformed/duplicate/stale cases.
5. Implement required-field validation only.
6. Expand tests and review contract before consumers rely on it.

## Lesson 6 — Mute controller
1. Understand sole ownership of extension mute transitions.
2. Define timed-event/player input and transition output.
3. Identify manual changes, overlap, pause, seek, speed, timer races.
4. Predict transitions for overlapping intervals and user actions.
5. Implement one timed interval with a fake player.
6. Test transitions; review protection of user intent.

## Lesson 7 — Caption renderer
1. Understand overlay rendering independently from audio.
2. Define caption/match/preferences input and overlay/no-op output.
3. Identify DOM rerender, accessibility, offsets, fallback risks.
4. Predict output when text changes before match arrives.
5. Mask one matched span in a fixture.
6. Test rerender/missing-span cases; review alignment/fallback.

## Lesson 8 — Integration and real-video evidence
1. Understand full event flow and limits of synthetic tests.
2. Define video metadata and timing-log outputs.
3. Identify browser, caption mode, speed, checkout, measurement risks.
4. Predict timing for reviewed recordings.
5. Create a repeatable real-video observation checklist.
6. Run/review matrix; label claims pass, fail, or unverified.

Future backend/account/database lessons require prior user approval of those designs.
