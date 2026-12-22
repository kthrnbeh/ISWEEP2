# MVP acceptance criteria

Thresholds below are experimental candidates, not guaranteed capabilities. Record browser/version, video ID, caption mode/language, speed, and measurement method. Use synthetic fixtures plus human-voice recordings on real YouTube. **Pass** meets the threshold in every required run; **fail** violates it; **unverified** means evidence is missing, incompatible, or too small.

## Measurement protocol

For each human-voice clip, record manually reviewed reference word start/end, adapter times, player mute transitions, and visible mask timing. Use video-relative milliseconds. Collect at least 30 selected-word occurrences across at least 3 videos and available caption modes, plus 10 non-selected controls per video. Repeat at normal speed and at least one altered speed. Report every occurrence, median, p95, worst case, misses, false positives, and unavailable timing. Keep a screen recording or timestamped log. This exploratory sample does not prove broad compatibility.

## Criteria

| Area | Proposed measurable criterion | Evidence/pass rule |
| --- | --- | --- |
| Local preferences | 20/20 save/reload cycles retain categories, terms, and independent caption/mute settings offline; malformed data recovers with diagnostic and no crash. | Automated storage tests and browser restart; any valid preference loss fails. |
| Matching accuracy | 100% expected results on reviewed whole-token, phrase, punctuation, Unicode, overlap, disabled-category fixtures; zero substring false matches. | Deterministic suite; missing suite is unverified. |
| Caption masking | 100% correct mapping in supported fixtures, zero stale masks after text/media change; exploratory real-video alignment median ≤150 ms and p95 ≤300 ms from reference onset. | DOM tests and real-video log; unsupported layouts reported separately. |
| Verified word timing | Only source-provided word-specific intervals verified. Segment intervals are not verified word timing. Candidate: ≥90% of supported words have absolute start/end error ≤150 ms. | Compare to manually reviewed reference; separate unavailable and estimated counts. |
| Audio mute start/end | Candidate absolute error median ≤150 ms and p95 ≤300 ms for each start and end on verified-timing events. | Compare player transition timestamps to reference interval; report endpoints independently. |
| Unnecessary audio muting | Zero mute for non-selected controls, stale events, or wrong-video events. | Player transition log; any instance fails. |
| Manual mute protection | 100% of at least 10 manual mute and 10 manual unmute interventions during active/inactive windows are respected; no clearing user mute or immediate stale re-mute. | Fake-player tests plus real player; any violation fails. |
| Pause/seek/speed | 100% synthetic scheduling cases correct across pause/resume, forward/back seek, and speed changes; real-video deviations logged. | Fake player/clock and real-video runs; untested action is unverified. |
| Reload/navigation | Across 10 reloads and 10 SPA video navigations, no prior-media event mutes new video and no stale overlay remains. | Lifecycle fixtures and browser runs; one cross-media action fails. |
| Offline | Matching, preferences, rendering, and mute decisions require zero network/API requests after extension load. | Browser network log and tests; required service dependency fails. |
| Real YouTube | Complete matrix over 3 videos, supported caption modes, and 30 selected occurrences; publish status by mode and limitations. | Evidence log includes checkout branch/commit and video/browser metadata. Missing entries are unverified; one clip is insufficient. |

## Timing policy

Missing timestamps prohibit audio muting. Caption masking follows a separate approved fallback. Segment timing is never described as verified word timing. Estimated timing stays ineligible for audio until uncertainty tolerance is approved.

Release gate: automated criteria pass, real-video matrix is published, and no manual-mute or unnecessary-mute failure remains. Failed/unverified timing claims must be listed as limitations.
