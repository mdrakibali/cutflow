---
name: code-review
description: Review Cutflow code and configuration for correctness, Expo and Workers compatibility, wire contract drift, and authorization scope.
---

# Cutflow code review

Read the affected project rules. Inspect the diff, new files, and actual callers. Trace shared exports into Expo and Wrangler. Check API validation, safe error handling, secret isolation and continued support for both mobile platforms. On mobile, check the architecture gate, direct imports, ownership, NativeWind usage and visual preservation. Confirm that native style exceptions match the documented reasons.

For overlays, check the shared interaction pattern, keyboard and scrolling behavior, dismissal protection, focus, and correct routing after a choice. Verify centralized border tokens, spacing, and type variants on affected states.

For runtime claims, look for observed test, Metro, or Worker results on the reviewed revision. Compare local examples and commands to the manifests and ensure infrastructure changes are in the active phase. Prioritize reproducible defects by impact and cite their file or symbol.
