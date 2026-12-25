# Project roadmap

| Stage                      | Scope and decision gate                                                                                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Phase 01 · Foundation      | npm workspaces, minimal Expo shell, versioned Worker health endpoint, shared contracts, and development verification                                                                             |
| Next · Mobile design       | Owner approves the next scope and supplies the Figma design. Translate approved frames into feature-owned components and verify Android and iOS behavior.                                        |
| Later · Media and identity | Approve identity, authorization, media retention, storage access, and metadata architecture before adding uploads or persistence. Evaluate D1 against the chosen data model and access patterns. |
| Later · Processing and AI  | Validate transcription and video-analysis providers, consent and data handling, queue and workflow retry semantics, and FFmpeg rendering feasibility on separate compute.                        |
| Later · Release            | Define monitoring, abuse limits, failure recovery, and device coverage before approving deployment or production services.                                                                       |

The [architecture](architecture.md) records the intended service boundaries and candidate bindings. The [phase report](phases/phase-01-foundation.md) records the verified foundation and pending decisions.
