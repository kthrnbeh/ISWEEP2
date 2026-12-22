# ISWEEP2

ISWEEP2 is a new project for a local-first YouTube MVP that aims to mute selected words and mask matching caption text without changing original media or taking control away from the viewer's manual mute choice.

## What exists today

Only planning documentation exists. The extension, website, API, database, matching, muting, and caption masking are **not implemented**. No runtime feature should be inferred from the proposed designs below.

## Proposed first release

The proposed MVP runs in a browser extension, stores preferences locally, uses a bundled categorized word library, observes supported YouTube captions, and separates detection, mute ownership, and caption rendering. It must work without an account or remote service. Timestamp accuracy and YouTube compatibility remain to be proven through tests.

## Proposed development order

1. Review contracts and decisions; approve open product choices.
2. Build the extension foundation and local preference flow.
3. Add the bundled library and pure matcher.
4. Add a caption/timing adapter and event validation.
5. Add the single mute controller and independently controlled caption renderer.
6. Run synthetic tests, then real-video integration checks before claiming support.

Each checkpoint should produce a small reviewable change and a written pass/fail/unverified result. A possible future backend is a separate project phase, not a prerequisite for the extension MVP.

## Teaching and review standard

ChatGPT explains each concept and gives a small exercise before or alongside implementation. For each change, review the **before** behavior or code, predict the result, inspect the **after** change, and explain why its tests support the result. Review assumptions, failure paths, and limits as well as successful cases. Every new function must meet the permanent documentation standard in `docs/DECISIONS.md`; examples must be labeled as teaching or executable code. No runtime implementation has begun.

## Documents

- [Architecture](docs/ARCHITECTURE.md)
- [ISweep 1 lessons](docs/ISWEEP1_LESSONS.md)
- [MVP acceptance](docs/MVP_ACCEPTANCE.md)
- [Learning roadmap](docs/LEARNING_ROADMAP.md)
- [Decisions](docs/DECISIONS.md)

## Dependencies and repository state

No runtime dependencies have been selected or installed. Any future dependency proposal must state its purpose and why browser/platform APIs are insufficient. This local folder is the ISWEEP2 development checkout; ISweep 1 is reference-only and must not be modified or copied from.
