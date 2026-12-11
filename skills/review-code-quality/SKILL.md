---
name: review-code-quality
title: Code quality review
description: Code quality pass on a diff — hidden complexity, duplicated derivation, defensive code, implementation-bound tests, project design rules. Use as one pass of a full review.
---

# Code quality review

Review only the diff. Lint and checks are already green: do not repeat them.

Load `software-design`, `code-quality-smells` and `tests-smells`. Read the
project's written rules: `.agents/software-design.md`,
`.agents/refactoring.md`, `.agents/coder.md` when present. They are decisions
already made, not preferences to re-litigate. A card rule justifies the
behaviour, not the form.

**Block even when the code is correct today:**

- Duplicated derivation: the same identity, value or state computed in more
  than one place. "Same inputs, same output" is not a defence: the next edit
  to one call site diverges silently. One computation point; consumers
  receive the result, they never recompute it.
- Repeated transformation: the same normalisation or mapping applied twice to
  the same data in one flow. Idempotence today does not say which stage owns
  the shape.
- Hidden decomposition: private helpers chained f1 -> f2 -> f3, or a helper
  shorter than its signature. The decomposition costs more than the code it
  hides.
- The smell is a check on a value being empty, or worse on one of its props
  (`x?.y`, `x === undefined`, `typeof x.prop === 'undefined'`, `x == null`,
  `if (!x)`). Two fixes: if creation is ours, make the value total and delete
  the guard; if emptiness is real, design it in — an error is part of reality,
  not an exception — by splitting the input into its cases first and applying
  one strategy per subset. A per-item existence branch repeats the decision
  and hides the missing case in a falsy value.
- A written project rule broken in the diff.

Judge the design, not only the behaviour. For a structural finding, name the
divergence scenario and the fix, not a current bug.

Return <= 8 lines: VERDICT (pass | issues) + findings with severity, location,
the triggering scenario and the concrete fix.
