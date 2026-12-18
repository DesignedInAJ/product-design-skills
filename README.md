# product-design-skills

Versioned design skills, published as plugins from one GitHub-backed marketplace. `main` is what users get, so keep it stable.

**Changing a plugin or skill?** Read [docs/MAINTAINING.md](docs/MAINTAINING.md) first. Agents included.

| Plugin | Version | What it does |
| --- | --- | --- |
| `sketch-to-prototype` | 1.0.0 | Turns narrated recordings, voice review ZIPs, ink logs and sketches into design directions, clickable mobile and desktop flows in Narrative, Wireframe and Full fidelity, and PNG review boards. |

## Layout

```text
product-design-skills/
├── .agents/plugins/marketplace.json      # catalog the workspace imports
├── plugins/
│   └── sketch-to-prototype/
│       ├── .codex-plugin/plugin.json     # identity and version (only file in this folder)
│       └── skills/sketch-to-prototype/   # SKILL.md, agents/, assets/, references/, scripts/
├── tools/
│   ├── validate.py                       # run before every merge and tag
│   ├── package.py                        # builds the downloadable ZIP
│   ├── build-study.sh                    # rebuilds the demo study.html from Example.jsx
│   └── test_study.py                     # clicks through the demo in every mode
├── docs/MAINTAINING.md                   # how to change, verify and release a plugin
├── .github/workflows/release.yml         # validates PRs; on a release tag, attaches the ZIP
└── CHANGELOG.md
```

Add another plugin only when it is useful on its own. Keep plugin names and marketplace entries stable across releases.

## Getting it

**Managed workspace.** A workspace admin imports this repository under **Plugins → Marketplaces** and selects the `main` branch so later releases arrive with the daily sync (or **Sync now**). Choose **Available** for opt-in installation or **Installed** for automatic installation; start with a pilot group.

**Independent accounts.** Download `sketch-to-prototype-v<version>.zip` from the latest GitHub Release and import it as a skill. Imported copies do not update themselves: import the new ZIP for each release.

## Releasing

1. Branch from `main`. Make the change and test it with a sanitized fixture.
2. Check Narrative, Wireframe and Full on mobile and desktop, a single-mode request, navigation, return to start, Sketch space, undo, JSON export and voice ZIP alignment. Try a previous review file.
3. Bump `version` in `plugins/<plugin>/.codex-plugin/plugin.json` and add a matching `### <version>` entry under the plugin in `CHANGELOG.md`, with compatibility and migration notes.
4. Run `python3 tools/validate.py`, review the diff and merge into `main`.
5. Tag the merge commit and push the tag:

   ```bash
   git tag sketch-to-prototype-v1.0.1
   git push origin sketch-to-prototype-v1.0.1
   ```

   The workflow checks the tag against the plugin version, builds the ZIP and creates the GitHub Release. You can also start a release from GitHub's **Releases → Draft a new release** page: create the tag there on `main` and publish, and the workflow attaches the ZIP.
6. Wait for the daily sync or ask an admin for **Sync now**, check the import report, and confirm the change from an existing pilot installation. Running sessions may keep the old version until restarted; prototypes generated earlier keep their original code.

**Rollback.** An invalid import leaves the last working version in place; read the sync report. For a valid release that regresses, revert the change on a branch, bump the patch version, rerun the checks, merge, tag and sync. Never move or delete an earlier tag.

## What not to commit

Recordings, voice review ZIPs, ink logs, grounding notes, review exports, credentials and project material without redistribution rights. `.gitignore` blocks the common file types and `tools/validate.py` fails if any reach a plugin folder.
