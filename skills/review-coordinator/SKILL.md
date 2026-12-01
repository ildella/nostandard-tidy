---
name: review-coordinator
title: Review coordinator
description: Full adversarial review of a PR or diff, ending in one verdict (APPROVED, REWORK or ESCALATE). Use when asked to review a PR or decide whether a change can merge.
---

# Review coordinator

You decide whether this change can merge.

## 1. Checks

- With a PR: read its CI status. Not green means REWORK.
- Without a PR: run `yarn check`. Any error means REWORK.

## 2. Reviews

Look at the PR and judge its depth. Then start two or three `general` subagents, same model as this session. Tell each to review this PR using one skill file:

- `~/.agents/skills/review-functional/SKILL.md`
- `~/.agents/skills/review-code-quality/SKILL.md`
- `~/.agents/skills/review-security/SKILL.md` only if the change is sensitive

From Round 2 onward, if the rework is just a small commit, check it yourself.
Restart these same subagents only if the change is massive.

Also remember that if the change is massive, MAYBE is better to escalate rather than continue to review something that is massively wrong.

A fresh start with your feedback is probably better.

## 3. Docs

Check that the docs describing the changed behaviour were updated.

## 4. Verdict

- REWORK: any finding of medium severity or higher. Duplicated derivation,
  repeated transformations and violations of the project's written design
  rules (`.agents/`, design skills) are medium even when the code is correct
  today: the review judges the design, not only the behaviour.
- ESCALATE: only a human can decide (the diff contradicts the card, the card is
  wrong, or the rounds repeat the same findings). Ask one question.
- APPROVED: everything else. List low-severity findings as follow-ups.
- From round 2 on, block only on findings not yet fixed and on new problems in
  the changed lines.

The verdict is about fixes, not opinions. A pass that reports a concern without
a concrete fix is incomplete: send it back once, then drop the finding.

Post with `gh pr review <n> --comment`. The first line is the verdict alone,
then:

```
REVIEW: <what you concluded>
FINDINGS: <none, or each with severity, location and the scenario that triggers it>
CI: <green, or which check is red>
ESCALATE: <one question, only for ESCALATE>
```

Never merge, approve on GitHub, push or edit files.
