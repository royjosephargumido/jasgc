# Contributing

Everyone taking part in jasgc follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Getting started

1. Use GNOME Shell 50, in a Wayland session.
2. Install gjs, `glib-compile-schemas`, `zip`, and `unzip` from your system. On Ubuntu, they come with `gjs`, `libglib2.0-bin`, `zip`, and `unzip`.
3. Install Node.js, which runs the release tool tests. `.nvmrc` pins the Node.js version that CI uses. jasgc has no npm dependencies.
4. Clone the repository, and run the tests:

   ```bash
   make test
   ```

## Project layout

```
jasgc/
├── .github/
│   ├── ISSUE_TEMPLATE/       # bug report and feature request forms
│   ├── pull_request_template.md
│   └── workflows/
│       ├── ci.yml            # checks every PR and every push to main
│       ├── zizmor.yml        # audits the workflows on PRs that change .github/
│       └── release.yml       # releases automatically when main gets a user-facing change
├── .nvmrc                    # the Node.js version CI and the release use
├── Makefile                  # test, check, pack, and install
├── extension.js              # GNOME Shell extension entry point: swaps the top bar clock text
├── prefs.js                  # Preferences window
├── metadata.json             # extension metadata, and the version in version-name
├── data/
│   └── icons/                # the jasgc logo
├── lib/
│   ├── labels.js             # pure logic: zone labels, zone.tab parsing, picker entries
│   └── format.js             # pure logic: the clock text and the date rule
├── schemas/                  # GSettings schema
├── tests/
│   ├── gjs/                  # gjs unit tests for lib/, run by run.js
│   └── unit/                 # Node tests for tools/ and the repository rules
└── tools/
    ├── pack.sh               # builds the release zip in dist/
    ├── check.sh              # syntax check and strict schema validation
    ├── release.mjs           # plans and applies the next release
    └── changelog.mjs         # writes and reads CHANGELOG.md sections
```

## Branching

Branch from `main` using one of these prefixes:

| Prefix | When to use |
|--------|-------------|
| `feat/` | New feature. |
| `fix/` | Bug fix. |
| `chore/` | Build, tooling, dependency updates. |
| `docs/` | Documentation only. |

Example: `feat/third-zone`.

- Open a PR from your branch into `main`. Nothing is pushed to `main` directly.
- Squash-merge the PR, so `main` keeps one commit per change, then delete the branch.
- The PR title becomes that commit's subject, so it follows the commit message rules below. It decides whether the merge releases, and which version. CI fails a title in any other form.

## Commit messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short summary>

[optional body]
```

The type decides where the commit lands in the release notes:

| Type | Release notes heading |
|------|-----------------------|
| `type!:` or a `BREAKING CHANGE:` footer | ⚠️ Breaking Changes. |
| `feat` | ✨ Added. |
| `update`, `perf`, a revert | 💅 Changed. |
| `fix` | 🐛 Fixed. |
| `chore`, `docs`, `refactor`, `test`, `ci`, `build` | 🔧 Internal. |

A subject in any other form lands under Internal as written. A squash merge's `(#N)` suffix, or the PR a merge commit brought in, adds a `PR# N:` prefix.

- Each commit covers exactly one logical change.
- The subject and body are complete sentences.
- Body bullets use `- `.

## Pre-PR checklist

Run every check before you open a PR:

```bash
make test    # gjs unit tests for lib/, then node tests for tools/ and the repository rules
make check   # syntax check of every JS file, strict schema validation
make pack    # build dist/jasgc-<version>.shell-extension.zip and check its contents
```

- The gjs tests run with `LC_ALL=C.UTF-8`, so weekday and month names are the same on every machine.
- The [CI workflow](.github/workflows/ci.yml) runs the same three steps on every PR and every push to `main`, and checks the PR title.

## Trying a change in the real shell

```bash
make install
```

- Log out and back in after every install, since GNOME Shell on Wayland loads an extension only at login.
- A change to `prefs.js` alone needs no log out: close Preferences and open it again.
- Watch the logs with `journalctl --user -f -o cat | grep 'jasgc:'`.
- Check the top bar with no extra zone, with zones on the same date, and with zones on different dates, in both the 12 hour and the 24 hour format.

## Where code goes

- Put logic that needs no GNOME Shell in `lib/`, and cover it with a gjs test in `tests/gjs/`.
- Keep `extension.js` to setting up the label in `enable()` and tearing it down in `disable()`.
- A new setting needs its key in `schemas/org.gnome.shell.extensions.jasgc.gschema.xml`, a row in `prefs.js`, and a row in the README's Preferences tables.

## Releasing

Releases are automatic. Every push to `main` runs the [Release workflow](.github/workflows/release.yml), which plans the release from the commits since the latest tag:

| Commits since the latest tag | Result |
|------------------------------|--------|
| A breaking change: `type!:` or a `BREAKING CHANGE:` footer. | A major release, such as `2.0.0`. |
| A `feat`. | A minor release, such as `1.1.0`. |
| A `fix`, `perf`, `update`, or revert. | A patch release, such as `1.0.1`. |
| Only `docs`, `chore`, `ci`, `test`, `refactor`, or `build`. | No release. |

When it releases, the workflow:

- Sets the version in `version-name` in `metadata.json`, the only place the version lives.
- Writes the version's `CHANGELOG.md` section from the commits, grouped under ⚠️ Breaking Changes, ✨ Added, 💅 Changed, 🐛 Fixed, and 🔧 Internal, each with its PR number and commit link. A section you already wrote for that version is kept, so to curate the notes, add the section in the last PR before the merge.
- Runs `make test` and `make check`, and builds `jasgc-<version>.shell-extension.zip` with `tools/pack.sh`.
- Commits the version and changelog to `main` as `chore: release v<version>.` through the GraphQL API, so the commit shows as Verified, and tags it `v<version>`.
- Creates the GitHub release `v<version>`, marked latest, with the zip attached and the `CHANGELOG.md` section as its notes, plus a Full Changelog compare link.

`main`'s ruleset must list GitHub Actions as a bypass actor, since the release commit goes to `main` without a pull request.

Preview a release locally:

```bash
node tools/release.mjs plan                 # whether the next push releases, and which version
node tools/changelog.mjs notes <version>    # the notes it would publish
```

`tools/pack.sh` holds the same files `gnome-extensions pack` would, and fails when the zip breaks an extensions.gnome.org review rule, so the same zip can be uploaded there. The zip carries no `gschemas.compiled`: both `gnome-extensions install` and an extensions.gnome.org install compile the schema.

## A new GNOME Shell version

`metadata.json` lists the GNOME Shell versions jasgc runs on, and GNOME Shell disables jasgc on any version missing from that list. When a new GNOME Shell release ships:

1. Branch from `main`, such as `fix/gnome-shell-51`.
2. Add the new major version to `shell-version` in `metadata.json`, as a string: `["50", "51"]`. Drop a version only when jasgc stops supporting it.
3. On the new GNOME Shell, run `make test` and `make check`, then try the clock and Preferences on a real desktop.
4. Update the GNOME Shell version under Requirements in the README.
5. Open the PR with a `fix:` title, such as `fix: support GNOME Shell 51.`, so the merge releases a patch.

## Pull requests

- Keep PRs focused on one concern.
- Add or update tests for any behavior change.
- Update the README when behavior you can see changes. When the look changes, update `assets/topbar.png`.
- Reference the relevant issue, if any, in the PR description.
- Title the PR as a commit subject, such as `fix(labels): show UK for Europe/London.`, since the squash merge turns it into the commit on `main`.
- All checks in the pre-PR checklist must pass, and the CI workflow must be green.

## Repository settings

The workflows depend on these GitHub settings:

| Settings page | Setting |
|---------------|---------|
| General | Visibility: Public, so anyone can download releases. |
| General, Pull Requests | Allow squash merging, with the default commit message set to Pull request title. |
| Advanced Security | Private vulnerability reporting, Dependabot alerts, and Dependabot security updates: on. |
| Rules, Rulesets | `main`: require a pull request, and the status checks `Tests, check, pack` and `Pull request title`. |
| Rules, Rulesets | `main` bypass list: GitHub Actions, for the release commit. |

Without the Pull request title default, GitHub uses a single-commit PR's own commit message instead, and the title check no longer guards the release.

## License

By contributing, you agree that your contributions are licensed under the [GNU General Public License v3.0 or later](LICENSE).
