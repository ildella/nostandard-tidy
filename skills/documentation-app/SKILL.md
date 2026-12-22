---
name: documentation-app
title: Documentation in an app
description: Maintain documentation in a application software project. This is not to be used in maintaining libraries or frameworks or infrastructure documentation. 
---

# Documentation

In an application, documentation should be brief and explain high level specs,  design decision, and referencing external reference doc when needed.

## Length

Rule of thumb: a documentation file of 300 lines is wrong by definition.
150 lines is already stretching it. 

## Coupling

When the documentation is mentioning code files or even worst code functions, it's probably wrong. In an application software docs should not be super technical. 

Mentioning code should be treated as coupling and removed, exactly like code-to-code coupling. Test code mentioned in docs is even worst of course.

## Algorithm

When a document is explaining what the code will do in extreme details. That's the job of the code. The test is the specs, the code should be clear and intentional. Docs should not repeat. DRY principle applies in docs-code as well, exactly like coupling. Drop all these parts.
