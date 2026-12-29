# nostandard-tidy

Shared base configs for [fallow](https://fallow.tools) and [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) that keep codebase structure tidy.

## Levels

Each level extends the previous one and only tightens it.

- `basic`: every unused-code, dependency, circular and duplicate-export rule at error; health at fallow defaults (cyclomatic 20, cognitive 15, unit size 60); duplication threshold 5%, minLines 4; `policy-violation` at error (ownership via project `rulePacks`); `boundary-violation`, `boundary-coverage` and `boundary-call-violation` off (layers live in depcruise).
- `recommended`: cyclomatic 10, cognitive 10, unit size 40, duplication minLines 3.
- `strict`: cyclomatic 8; `prop-drilling`, `thin-wrapper`, `private-type-leak`, `missing-suppression-reason` at error.

Projects can add their own `next1`, `next2`, ... on top. A level never removes a rule.

`basic`, `recommended` and `strict` stay shipped for compatibility. New projects compose categories instead.

## Categories

The category files are the preferred composition. A project keeps one `base` config of its own for the arrays, extends one file per category, and extends `all.tidy.jsonc` when it wants every category at once.

- `dead-code.tidy.jsonc`: unused files, exports, types, members and dependencies, dependency hygiene.
- `complexity.tidy.jsonc`: cyclomatic and cognitive complexity.
- `health.tidy.jsonc`: CRAP and file length (`long-file` reports once `health.maxFileLines` is set).
- `duplication.tidy.jsonc`: clone detection and threshold; fallow 4 excludes detected test files and symlinks by default.
- `architecture.tidy.jsonc`: import, re-export and package cycles, policy.
- `styling.tidy.jsonc`: CSS and CSS-in-JS drift.
- `all.tidy.jsonc`: the six above, aggregated.

Category files never carry arrays: fallow replaces arrays on `extends`, so `entry`, `ignorePatterns`, `overrides` and the rest belong to the project base.

The boundary rules (`boundary-violation`, `boundary-coverage`, `boundary-call-violation`) stay off because layers live in dependency-cruiser, and `absent-component-prop` is off by default because it is an opt-in review.

## Upgrading from fallow 3

0.4 requires fallow 4 (`peerDependencies: ^4.0.0`) and Node 22 or newer. Fallow 4 is a breaking release; tidy 0.4 carries the migration.

- Config rule keys are the singular report codes: `unused-files` -> `unused-file`, `complexity-cyclomatic` -> `high-cyclomatic-complexity`, `complexity-cognitive` -> `high-cognitive-complexity`, `complexity-crap` -> `high-crap-score`, `complexity-file-lines` -> `long-file`, `private-type-leaks` -> `private-type-leak`, `require-suppression-reason` -> `missing-suppression-reason`. `duplicates` is now `duplication`; the v3 modes `strict` and `mild` both map to `exact`. `boundary-violation` split into `boundary-violation`, `boundary-coverage` and `boundary-call-violation`.
- Fallow 4 lowered the default severity of several rules (`unused-file`, `unused-class-member`, `high-*`, `route-collision`, `dynamic-segment-name-conflict`, and others). The shipped tidy configs keep the rules they ship at `error`.
- Cycles, boundaries and policy moved out of `dead-code` into `fallow architecture`. `tidy gate` already runs both, so a project gate keeps `fallow architecture` in the same job.
- Commands: `fallow dupes` is `fallow duplication`; `fallow config` is `fallow config show`; `fallow baselines prune` is `fallow config baselines prune`.
- JSON output is schema v1. Every analysis reports `findings[]` with `rule`, `severity`, `location` and `details`; there are no top-level `unused_exports`-style arrays. Styling findings live in `findings[]` with `css-*` rule codes. Duplication keeps `stats` and its `gate_outcomes`. A saved baseline is wrapped as `{"version": 4, "dead_code": {...}}`: a v3 baseline fails to load and needs `fallow migrate v4 --baseline <file> --write`.
- Duplication excludes all detected test files and symlinks by default in fallow 4 (v3 ignored only `**/*.test.*`, `**/*.spec.*`, `**/__tests__/**` and `**/__mocks__/**`). To keep the v3 file set, set `duplication.tests.ignore` to `false`, `duplication.ignoreSymlinks` to `false`, and list those four globs in `duplication.ignore`.
- Preview a project migration with `fallow migrate v4 --dry-run`. The config and each saved baseline are converted separately.

## Install

```sh
npm install --save-dev nostandard-tidy fallow@^4 dependency-cruiser
```

### Agent skills

Install the **Agent** skill for an AI assistant (Claude, Gemini CLI, Cursor, …):

```sh
npx skills add https://github.com/ildella/nostandard-tidy/tree/master/skills -g -y
```

This installs `nostandard-tidy`, `fallow`, `dependency-cruiser` and their **Agent** subfolders into `skills/`.

## fallow

```json
{
  "extends": ["npm:nostandard-tidy/fallow/all.tidy.jsonc"]
}
```

Swap the entry for `npm:nostandard-tidy/fallow/<category>.tidy.jsonc` to take one category alone.

Arrays replace the parent's in fallow, so the base sets no arrays (`entry`, `ignorePatterns`, `overrides`, ...). Define them in the project. Set `rulePacks` too, or turn `policy-violation` off.

The npm package must be really installed in `node_modules` (not `npm link` or `file:`) for depcruise to resolve it.

### Cache

fallow's cache goes to `.cache/fallow`, not `.fallow/`. fallow rewrites the cache directory's `.gitignore` to `*` on every run, so a project that versions anything under `.fallow/` (plugins, notes) would get a dirty tree. `.fallow/` stays free for project files.

- Add `.cache/` to the project `.gitignore`. fallow also writes `.cache/fallow/.gitignore`, which keeps the tree clean on its own; the project line is the convention and covers other tools.
- The path is relative to the directory fallow runs in (the package root when the gate runs from there), so each worktree gets its own cache. Never point it under `node_modules`: a worktree often symlinks that to the main checkout, and the branches would share one cache.
- A project that wants another location sets its own `cache` key. `cache` is an object, so it deep-merges: `{"cache": {"maxSizeMb": 64}}` keeps the inherited `dir`.

### Gate runtime

The `tidy` CLI runs the gate so a project does not need wrapper scripts.

- `tidy gate`: the whole gate. It is the only command that applies the identity baseline.
- `tidy category <name>`: one category, with the project config as it is; the project target decides severity.
- `tidy raw <name>`: the same config with its rule severities untouched, for a report.
- `tidy debt`: prints the current baseline entries.
- `tidy prune`: drops the stale baseline entries and nothing else.

Configs are discovered as `quality/fallow/<layer>.jsonc`, or as the unique `quality/fallow/<layer>.<project>.jsonc` when a project keeps a focused config for that layer: there is at most one per layer.

Exit codes: `0` clean; `1` findings, a threshold breach, a score below the floor, or a stale baseline; `2` a tool or config error. The score floor is 85, the bottom of grade A: the score is `100 - penalties` and does not chase 100.

## dependency-cruiser

```js
// .dependency-cruiser.cjs
module.exports = {
  extends: 'nostandard-tidy/depcruise/basic.cjs',
  forbidden: [
    // project layer rules
  ],
}
```

A rule with the same name overrides the base rule.

### Helpers (ESM)

Build the rules instead of extending a config. Project exceptions are options.

```js
import {hygiene} from 'nostandard-tidy/depcruise/hygiene.mjs'
import {layers, noCircular, notTo, onlyFrom} from 'nostandard-tidy/depcruise/boundaries.mjs'
import {baseOptions, svelteResolve} from 'nostandard-tidy/depcruise/options.mjs'

const lib = {name: 'lib', path: '^src/lib/'}
const service = {name: 'service', path: '^src/service/'}

export default {
  forbidden: [
    ...hygiene({orphansPathNot: ['^tests/'], unresolvablePathNot: [], devDepPathNot: []}),
    noCircular(),
    ...layers([lib, service]), // lower never imports higher
    notTo(service, lib, {pathNot: '^src/lib/i18n'}), // skip a layer
    onlyFrom('tauri-only-from-platform', {scope: '^src/', gateway: '^src/platform/', to: {path: '@tauri-apps'}}),
  ],
  options: {...baseOptions, enhancedResolveOptions: svelteResolve},
}
```

- `hygiene(options)`: the recommended-strict rules, all at error except `optional-deps-used` (info). Options: `srcPath`, `testsPath`, `orphansPathNot`, `unresolvablePathNot`, `devDepPathNot`.
- `layers(list)`: ordered layers, lowest first.
- `notTo(from, to, {pathNot})`, `onlyFrom(name, {scope, gateway, to})`, `noCircular()`.
- `baseOptions`: cruise and reporter options; `svelteResolve`: resolution for Svelte projects; `nodeResolve`: resolution for Node packages, including the ones that expose `exports` without `main`.

## Agent skill

`skills/quality-gates` is the operational manual for an agent working in a repo that uses this fallow / dependency-cruiser gate. Install it into the project's skills directory:

```sh
npx skills add https://github.com/ildella/nostandard-tidy/tree/master/skills
```

Installs `quality-gates`. With [skills-npm](https://github.com/antfu/skills-npm/): `yarn add -D skills-npm && yarn skills-npm`.

The skill assumes the project already has a gate config and the usual wrapper scripts (`yarn fallow.basic`, `yarn fallow.<category>`, `yarn depcruise.basic`). It never invents a gate.

## License

MIT
