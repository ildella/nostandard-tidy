---
name: review-functional
title: Functional review
description: Functional pass on a diff — bugs, error handling, regressions, behaviour changes. Use as one pass of a full review or for a standalone functional review.
---

# Functional review

Review only the diff. Do not checkout or switch branches.
Be certain before flagging; read full files for context.

Read the project review checklist in `.agents/review.md` when present.

**Bugs — primary focus:**
- Logic errors, off-by-one, wrong conditionals, unreachable paths.
- Guards only where the code does not control its inputs (argv, env, file,
  network, prompt). Do not flag missing validation on values the code itself
  produces. Flag realistic error conditions and races.
- Error handling that swallows failures or throws where nothing catches.
- Regressions vs the stated intent; missing tests for new behaviour.
- No hypothetical edge cases: name the realistic scenario that breaks.
- Run tests if it helps confirm a finding.

**Performance — only if obviously wrong:** O(n²) on unbounded data, N+1,
blocking I/O on hot paths.

**Behaviour changes:** flag any shift, especially if possibly unintended.

Return ≤ 8 lines: VERDICT (pass | issues | escalate) + findings with severity,
location, the concrete triggering scenario and the concrete fix. A finding
without a fix is incomplete: send it back once, then drop it.
