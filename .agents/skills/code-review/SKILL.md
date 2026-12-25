---
name: code-review
description: Review Cutflow code and configuration for correctness, Expo and Workers compatibility, wire contract drift, and authorization scope.
---

# Cutflow code review

Read the affected project rules. Inspect the diff, new files, and actual callers. Trace shared exports into Expo and Wrangler. Check API validation and safe error handling, secret isolation, and continued support for both mobile platforms.

For runtime claims, look for observed test, Metro, or Worker results on the reviewed revision. Compare local examples and commands to the manifests and ensure infrastructure changes are in the active phase. Prioritize reproducible defects by impact and cite their file or symbol.
