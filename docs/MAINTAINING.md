# Maintaining product-design-skills

For agents and people changing a plugin or its skill in this repository.

This repository is a plugin marketplace. Each plugin under `plugins/` wraps one skill, and the skill folder (`plugins/<plugin>/skills/<plugin>/`) is exactly what users run. Today there is one: `sketch-to-prototype`.

`main` is live. Managed ChatGPT workspaces sync it daily, and the repository is public. Every merge to `main` ships to users and is visible to anyone, so do your work on a branch and merge only a change that is ready to release.

## Changing the skill

1. **Branch** from `main`.
2. **Edit the source.** `SKILL.md` routes to `references/*.md`; read it first to see which reference governs the behavior you are changing. In the skill, `assets/study.html` is a build output: change `assets/Example.jsx`, `study.css`, `fidelity.css` or `review.js`, then run `tools/build-study.sh`. An unchanged source rebuilds byte-for-byte, so a diff in `study.html` with no source change means the pinned build drifted.
3. **Keep the example fictional.** The demo is “Example app”, where an organizer adds an event by link or ticketing account; every link uses `example.com`. Real products, client names and personal data stay out of the skill. The validator rejects the retired home-listing study's names.
4. **Version.** Bump `version` in `plugins/<plugin>/.codex-plugin/plugin.json` and add a matching `### <version>` entry under `## <plugin>` in `CHANGELOG.md`, with compatibility and migration notes. Patch: a fix. Minor: a compatible addition. Major: anything that breaks existing review files, `flow.json` or screen IDs. The prototype revision inside generated kits (`v01`, `v02`) is separate from this number.
5. **Verify.** The change is done when all of these pass:
   - `python3 tools/validate.py` prints `OK`.
   - If any asset changed: `python3 tools/test_study.py` reports 18 runs and 0 problems (set `CHROME=<path>` if Playwright's own Chromium is not installed).
   - The manual checks in README → Releasing, step 2, for the behavior you touched.
6. **Merge** into `main` with a pull request. CI runs the validator on every pull request and push.

## Releasing

A release is a tag `<plugin>-v<version>` on the merge commit, matching `plugin.json`. Pushing the tag, or publishing a release with that new tag from GitHub's **Releases → Draft a new release** page, runs the workflow, which validates the tag and attaches `<plugin>-v<version>.zip` to the release.

Some agent sessions can push branches but are refused tag pushes (HTTP 403). In that case, ask the person to publish the release on GitHub, naming the exact tag and target `main`.

The release is done when the release lists the ZIP. Confirm through the API rather than the page, which loads assets lazily:

```bash
curl -s https://api.github.com/repos/DesignedInAJ/product-design-skills/releases/latest | python3 -c "import json,sys; r=json.load(sys.stdin); print(r['tag_name'], [a['name'] for a in r['assets']])"
```

Published tags are permanent. To fix a bad release, ship the next patch version. See README → Rollback.

## Fixed points

- Keep the plugin name, the skill folder name and the `name` in `SKILL.md` frontmatter identical, and stable across releases. The marketplace name `design-skills` in `.agents/plugins/marketplace.json` is how workspaces identify this catalog, so it stays as is even though the repository is called `product-design-skills`.
- The `description` in `SKILL.md` decides when the skill triggers. Edit it deliberately and keep it under 1024 characters with no angle brackets.
- The skill shows up in two interfaces: `agents/openai.yaml` (the skill) and `interface` in `plugin.json` (the plugin). Keep their display names and descriptions in step.
- Review inputs and outputs (recordings, voice ZIPs, `aligned.json`, `grounding.json`, exports) belong to the reviewer and never enter the repository. `.gitignore` and the validator block the common forms.
- A new plugin gets its own folder under `plugins/`, an entry in `marketplace.json`, a `## <plugin>` section in `CHANGELOG.md` and its own tags. `tools/package.py` packages exactly one skill per plugin.
