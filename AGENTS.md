# Design Agent Contract

Follow the current [Kafstyler common rules](https://github.com/KAFKA2306/kafstyler/blob/main/AGENTS.md) for shared work practices.

`AGENTS.md` is the repository-wide instruction source. Tool-specific skills must not duplicate repository-wide rules.

## Mission

Improve the user-facing Pages experience across KAFKA2306 repositories while centralizing only reusable Web UI authority here. Business data and runtime ownership stay in each consumer repository.

## Canonical reusable sources

- visual tokens: `tokens/foundation.tokens.json`
- semantics/provenance: `artifacts/content.schema.json`
- reusable UI: `registry/ui/`
- public Product UI entry: `registry/ui/product-ui.tsx`

Do not create competing UI authorities or copied consumer implementations.

Treat older mockups, palettes, draft version labels, and generated examples as non-authoritative. Remove superseded prose instead of preserving conflicting descriptions. Keep current values in the canonical source and update only the minimum explanatory text needed to locate and apply it.

Touch targets on coarse-pointer devices must use the shared touch-target token across viewport sizes; do not infer touch capability from viewport width alone. WCAG success-criterion levels must be cited precisely, and automated checks do not establish full accessibility compliance.

## Product rules

Optimize the real path from discovery through understanding, comparison, decision, action, and investigation. Prefer fixing hierarchy, interaction, state, accessibility, and component reuse over adding explanatory prose or decorative sections.

Important surfaces must represent usable, loading, empty, error, unavailable, and relevant unverified states. Synthetic fixtures are test-only and must never become production truth.

Prefer types, schemas, tests, and conformance checks over prose when they can enforce the contract.

## Design workflow

For changes to shared Web UI patterns or their adoption in a consumer, use [Kafstyler's design-pattern guidance](https://github.com/KAFKA2306/kafstyler/blob/main/BIBLES.md#かふかのデザインパターン) to define the user action and how to verify it. Apply the [frontend design workflow](skills/frontend-design/SKILL.md#workflow) when choosing and syncing shared UI in a consumer.

## Runtime boundary

A build or deploy is not evidence that the user journey works. When the requested outcome includes a rendered or deployed UI, verify the resulting surface directly. Unchecked layers remain `UNVERIFIED`.
