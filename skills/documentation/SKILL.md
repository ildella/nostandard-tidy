---
name: documentation
title: Documentation
description: Maintain documentation in a software project.
---

# Documentation

Documentation should be brief. 
Documentation means explaining high level specs and design decision, and referencing external reference doc. 
This is not about fixing reference documentation that has different rules

## Length

Rule of thumb: a documentation file of 300 lines is wrong by definition.
150 lines is already stretching it. 

## How to clean

First: when the documentation is mentioning code files or even worst code functions, it's probably wrong. In an application software docs should not be super technical. 

Mentioning code should be treated as coupling, exactly like code-to-code coupling.
Test code mentioned in docs is even worst of course.
