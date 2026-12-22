# ISWEEP2

ISWEEP2 is a new, local-first project for selected-word muting and caption masking on YouTube. It should leave the source media unchanged and preserve the viewer's manual mute choice. This repository currently contains research and proposed design only; no extension, backend, website, or database is implemented.

## Project state

The local development folder is this repository root. The configured GitHub remote is `https://github.com/kthrnbeh/ISWEEP2`; at research time it had no published branch heads. ISweep 1 is a read-only reference, not a source tree to copy.

## Documents

- [Architecture](docs/ARCHITECTURE.md): components, boundaries, contracts, and failure behavior.
- [ISweep 1 lessons](docs/ISWEEP1_LESSONS.md): findings and evidence limits.
- [MVP acceptance](docs/MVP_ACCEPTANCE.md): measurable release gates.
- [Learning roadmap](docs/LEARNING_ROADMAP.md): staged implementation and teaching topics.
- [Decisions](docs/DECISIONS.md): proposed choices and items needing approval.

## Scope and constraints

Initial scope is local browser preference storage, bundled categorized terms, whole-word and phrase matching, YouTube caption/timing adaptation, one mute controller, and an independent caption renderer. No user account, remote sync, production data migration, or server is in the MVP. Future APIs and persistence require explicit design review.

## Development

No runtime dependencies or build steps are proposed yet. The first implementation should use browser platform APIs and a small automated test harness selected during implementation planning. Do not add a dependency without documenting the capability it provides and why a platform API is insufficient.
