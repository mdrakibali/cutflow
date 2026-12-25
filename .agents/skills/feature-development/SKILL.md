---
name: feature-development
description: Plan and implement an approved Cutflow capability that spans mobile features, API modules, or shared wire contracts.
---

# Cutflow feature development

Use the active phase report and the owner-approved requirements to identify the acceptance checks. Trace the normal entry points and define which workspace owns each part.

Keep Expo routes focused on composing one screen. Put feature components, hooks, types and services under `apps/mobile/src/features/<feature>` and use the mobile skill for styling and file boundaries. Put server-side rules in a focused `apps/api/src/modules/<module>` when handlers need business logic. Share only portable wire contracts. Read the mobile or backend skill for the relevant implementation steps.

Plan work in dependency order, from the contract to the producer and consumer. Verify the changed behavior through its normal entry point and update the relevant phase documentation with observed results.
