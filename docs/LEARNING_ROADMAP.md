# Learning roadmap

1. **Contracts first** — learn pure functions, input validation, Unicode/token boundaries, and write matcher examples before browser integration.
2. **Local data** — learn versioned JSON and browser storage lifecycle; implement defaulting and recovery without a server.
3. **Caption adapter** — learn event-driven browser code and timing uncertainty; isolate YouTube observation behind fixtures and diagnostics.
4. **Mute ownership** — model state transitions explicitly; use synthetic player objects to exercise overlap and user intervention.
5. **Caption rendering** — learn DOM overlays and accessibility; keep presentation independently switchable.
6. **Integration and field checks** — run synthetic tests, then the documented human-voice real-video matrix; capture limitations before expanding scope.
7. **Later, only after approval** — evaluate account identity, Flask API, SQLite schema, synchronization, and migration strategy as separate designs.

ChatGPT review should explain each concept, ask the learner to predict behavior, then inspect small changes and their tests. No dependency is justified by this plan yet.
