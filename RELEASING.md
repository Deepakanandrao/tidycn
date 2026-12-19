# Releasing

## How the branches work

| Ref | What it is |
| --- | --- |
| `main` | The released code. `npx shadcn@latest add Deepakanandrao/tidycn/<name>` reads `registry.json` from this branch, and tidycn.com is built from it. |
| `dev` | Where work happens. Pull requests target `dev`, and the daily upstream sync opens its pull request against `dev`. |
| `vX.Y.Z` tags | One per release. `npx shadcn@latest add Deepakanandrao/tidycn/button#v0.2.0` installs that release. |

Nothing is committed to `main` directly. It only moves forward to a commit on `dev` that passed every check, so merging a pull request or a sync into `dev` does not change what users install.

## Who can update main and dev

Two rulesets on GitHub guard the branches. Both are under Settings, Rules, Rulesets, and the only bypass in both is the repository admin role, which the owner holds.

"main: releases only" blocks updates, force pushes and deletion of `main`. A pull request cannot be merged into `main` by anyone else, and the token GitHub gives a workflow cannot push to it.

"dev: pull requests with approval" blocks direct pushes, force pushes and deletion of `dev`. A change reaches `dev` through a pull request with one approval from someone who has write access to the repository, and a new commit on the pull request cancels earlier approvals. The daily sync opens a pull request, so it needs that approval too. The owner can still push to `dev` directly, and the release push relies on that.

## Dependencies are pinned to the release

Some components depend on others (Dialog needs Button). In `registry.json` each of those dependencies carries the release tag:

```json
"registryDependencies": ["Deepakanandrao/tidycn/button#v0.2.0"]
```

A component of the Rhea or the Vega style depends on the component of its own style in the same release (`Deepakanandrao/tidycn/rhea/button#v0.2.0`, `Deepakanandrao/tidycn/vega/button#v0.2.0`).

The transformer writes the tag from the `version` in the root `package.json`. A release sets that version, moves the dependencies to the new tag and tags the same commit. An item and its dependencies therefore always come from one release, also when someone installs an older tag.

On `dev`, between releases, the dependencies keep pointing at the last release. Installing from `#dev` gives you the named component from `dev` and its dependencies from the last release. A style that is new on `dev` is not in the last release, so its components that depend on other components install from GitHub only after the next release.

## Cut a release

1. Check that CI is green on `dev`.
2. Check that the repository has the `RELEASE_TOKEN` secret (see below).
3. On GitHub, open Actions, pick the Release workflow, choose Run workflow and enter the version (for example `0.2.0`).

The workflow then:

1. stops if the release token is missing, then checks out `dev` and confirms `main` can fast-forward to it,
2. runs `node scripts/release.mjs <version>`, which sets the version, points the dependencies at the new tag, commits `release: v<version>` and creates the tag,
3. runs typecheck, the transformer unit tests and registry validation, then for each style (Nova, Rhea and Vega) the playground build, the install test for all components and the style comparison against upstream,
4. pushes the tag, `dev` and `main` in one atomic push, which starts the site deploy.

If a check fails, nothing is pushed.

### The release token

Only the owner can update `main`, so the workflow publishes with the owner's token. Add a repository secret named `RELEASE_TOKEN` holding a fine-grained personal access token of the owner for this repository, with write access to Contents and Workflows. Workflows access is needed for a release that changes files under `.github/workflows`.

Without the secret the workflow stops at its first step. Release by hand instead (next section).

## Release by hand

```bash
git switch dev
git pull
pnpm install
node scripts/release.mjs 0.2.0
pnpm run typecheck
pnpm run test
pnpm run playground:build
pnpm run registry:validate
pnpm run test:install -- --all
pnpm run test:compare
TIDYCN_STYLE=rhea pnpm run playground:build
pnpm run test:install -- --all --style rhea
pnpm run test:compare -- --style rhea
TIDYCN_STYLE=vega pnpm run playground:build
pnpm run test:install -- --all --style vega
pnpm run test:compare -- --style vega
git push --atomic origin v0.2.0 dev dev:main
```

`scripts/release.mjs` commits and tags locally and pushes nothing. If a check fails after it ran, delete the local tag and the release commit, fix the problem on `dev` and start again. The push to `main` starts the site deploy.

The push has to come from the owner's account. Git reports that the rule on `main` was bypassed.

## Version numbers

While the version is below 1.0:

- Raise the minor number (`0.2.0` to `0.3.0`) when a release changes something users already rely on: a renamed or removed `.tcn-*` class, a removed component, a changed install command.
- Raise the patch number (`0.2.0` to `0.2.1`) for upstream syncs, fixes and additions.

## Fix something in a release

Commit the fix to `dev` and cut a patch release. Do not commit to `main`.

## Try an unreleased component

```bash
npx shadcn@latest add Deepakanandrao/tidycn/button#dev --overwrite
```

## History

`v0.1.0` marks the code that was live on `main` before this branch model existed. Its `registry.json` lists dependencies without a tag, so they resolve to whatever `main` holds.
