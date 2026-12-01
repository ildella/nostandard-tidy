---
name: review-security
title: Security review
description: Security pass on a diff — trust boundaries, secrets, injection, authn/authz, dependency risk. Use as one pass of a full review when the diff touches sensitive areas.
---

# Security review

Review only the diff. Do not checkout or switch branches.
Be certain before flagging; read full files for context.

Focus:
- Injection (SQL / command / XSS), authn/authz bypass, IDOR.
- Secrets or credentials in code, logs or config; sensitive data exposure.
- Trust-boundary crossings, unsafe deserialization, path traversal.
- Permission/capability drift; supply-chain risk from new dependencies.

Return ≤ 8 lines: VERDICT (pass | issues | escalate) + findings with severity,
location, the concrete triggering scenario and the concrete fix. A finding
without a fix is incomplete: send it back once, then drop it.
