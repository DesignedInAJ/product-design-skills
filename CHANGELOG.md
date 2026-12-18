# Changelog

Each plugin is versioned on its own with semantic versioning. Tags use the form `<plugin>-v<version>`, for example `sketch-to-prototype-v1.0.1`. The prototype output revision (`v01`, `v02` … inside generated review kits) is separate from these release numbers.

## sketch-to-prototype

### 1.0.0 — 2026-12-18

First tested release, packaged from the `sketch-to-prototype-v12` snapshot.

- Narrative, Wireframe and Full fidelity by default, with single-level and subset requests honoured.
- Mobile and desktop views with step preservation when switching view or fidelity.
- Browser voice review (Sketch, Record, Use/Draw, Undo, Save ZIP) and OBS ink-log alignment via `scripts/align.py`.
- Direction exploration guide with a neutral worked example in `assets/study.html`: a fictional “Example app” where an organizer adds an event by link or ticketing account. All names, dates and links are invented (example.com). This replaces the home-listing study in the v12 snapshot, including its product name, third-party platform names and sample properties.
- Review kit output: `flow.json`, PNG boards via `scripts/board.py`, optional single-file assembly via `scripts/assemble.py`.

Compatibility: reads voice review ZIPs and JSON exports produced by v12 and earlier review builds.
Migration: none.
