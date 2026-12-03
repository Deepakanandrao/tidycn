# Releasing

## How the branches work

| Ref | What it is |
| --- | --- |
| `main` | The released code. `npx shadcn@latest add Deepakanandrao/tidycn/<name>` reads `registry.json` from this branch, and tidycn.com is built from it. |
| `dev` | Where work happens. Pull requests target `dev`, and the daily upstream sync opens its pull request against `dev`. |
| `vX.Y.Z` tags | One per release. `npx shadcn@latest add Deepakanandrao/tidycn/button#v0.2.0` installs that release. |

Nothing is committed to `main` directly. It only moves forward to a commit on `dev` that passed every check, so merging a pull request or a sync into `dev` does not change what users install.

## Dependencies are pinned to the release

Some components depend on others (Dialog needs Button). In `registry.json` each of those dependencies carries the release tag:

```json
"registryDependencies": ["Deepakanandrao/tidycn/button#v0.2.0"]
```

The transformer writes the tag from the `version` in the root `package.json`. A release sets that version, moves the dependencies to the new tag and tags the same commit. An item and its dependencies therefore always come from one release, also when someone installs an older tag.

On `dev`, between releases, the dependencies keep pointing at the last release. Installing from `#dev` gives you the named component from `dev` and its dependencies from the last release.

## Cut a release

1. Check that CI is green on `dev`.
2. On GitHub, open Actions, pick the Release workflow, choose Run workflow and enter the version (for example `0.2.0`).

The workflow then:

1. checks out `dev` and confirms `main` can fast-forward to it,
2. runs `node scripts/release.mjs <version>`, which sets the version, points the dependencies at the new tag, commits `release: v<version>` and creates the tag,
3. runs typecheck, the transformer unit tests, the playground build, registry validation, the install test for all components and the style comparison against upstream,
4. pushes the tag, `dev` and `main` in one atomic push,
5. starts the site deploy.

If a check fails, nothing is pushed.

### When the release changes a workflow file

GitHub does not let the default workflow token push commits that change files under `.github/workflows`. The publish step fails in that case and nothing is pushed. Either release by hand (next section), or add a repository secret named `RELEASE_TOKEN` holding a fine-grained personal access token for this repository with write access to Contents and Workflows. The workflow uses it when it is set.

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
git push --atomic origin v0.2.0 dev dev:main
```

`scripts/release.mjs` commits and tags locally and pushes nothing. If a check fails after it ran, delete the local tag and the release commit, fix the problem on `dev` and start again. The push to `main` starts the site deploy.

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
