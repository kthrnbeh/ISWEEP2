# ISweep 1 lessons

This retrospective separates public source evidence from user-reported behavior. ISweep 1 is reference-only; no code is copied into ISWEEP2.

## Verified public source facts

- Public `main` README describes a website prototype, browser extension, and Flask-style backend in one repository with an intended account/preferences/event flow.
- README describes website preferences in `localStorage`, extension preferences in browser storage, backend preference routes, local fallback language, configuration, and a manual YouTube smoke-test flow.
- Public Git refs show `main`, `development`, and additional fix branches. This proves branch divergence is possible, not which checkout is authoritative.
- README event example carries text/confidence and requests a backend action, but does not define tested per-word video timing or detailed event identity.

These are public documentation facts, not proof the paths work. A source-level audit of both branches, including website scripts, extension storage calls, Flask routes/models, word libraries, and tests, still needs exact file/commit evidence.

## User-observed failures (reported history; not independently reproduced here)

- Selected-word list appeared empty in Chrome.
- Captions-only and word-mute controls/settings were separate and could be confused.
- Caption display regressions occurred.
- Unit tests passed while real-video word muting failed.
- Multiple local checkouts and branch confusion obscured which code was tested.
- Timing was uncertain; caption segment timing did not reliably prove word-specific timing.

Record reproduction details, branch/commit, browser version, and video fixture when available. These observations are not claimed as source-code-verified findings.

## Lessons and proposed response

- Website `localStorage` and extension `chrome.storage.local` are separate stores. A website preference change does not automatically update extension preferences.
- Backend-dependent preference synchronization adds identity, connectivity, and conflict failure modes. Start with extension-local preferences; website/account/sync remains a separate approval.
- Keep captions-only presentation and word-mute behavior independently configurable, with clear labels and tests for combined states.
- Distinguish caption segment timestamps from verified word timestamps. Never claim precise word muting from line-level timing.
- Unit tests cannot establish real YouTube behavior. Test caption observation, timing, player state, navigation, and manual mute protection on real videos as well as synthetically.
- Record repository root, branch, commit, extension load path, and test target in every real-video report to prevent checkout confusion.

## Still unverified

Exact development-branch differences from main; actual website-to-extension synchronization; Chrome storage keys/flows; cause of empty list and caption regressions; test inventory/results; timing source/accuracy; and reproduction of each observed failure. Do not infer these from README alone.
