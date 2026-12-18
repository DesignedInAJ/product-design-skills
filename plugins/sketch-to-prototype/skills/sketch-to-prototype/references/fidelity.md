# Fidelity contract

Build Narrative, Wireframe and Full on every pass unless the user specifies a subset. Within each direction share the same flow, choices and branch history across levels. Explore alternative strategies separately only when they address an open decision.

## Viewports

Render the mobile preset at 393 × 852 CSS pixels (iPhone 15 portrait) with a 55 px corner radius. Reserve 59 px above and 34 px below content. Wireframe uses a simple rounded outline. Full adds an outer iPhone bezel, buttons, status bar, Dynamic Island and home indicator. Keep these decorations outside the interactive content and hidden from assistive technology. Preserve identical screen dimensions when switching.

Use a plain 1440 × 900 desktop and a plain custom viewport. Validate width and height as whole CSS pixels from 240 through 4096. Reflow based on preview width. Fit the rendered viewport uniformly after layout and offer 100% with panning. Transform pen coordinates back to the content including scroll offsets. Keep marks separate by screen, dimensions, preset and fidelity.

## 1 · Narrative (initial tab when available)

Use references/narrative.md. Show a plain page-copy column with separate italic intent notes below and a human conversation to the right. Preserve the mobile page width when adding a companion column. Stack on narrow hosts. Omit phone hardware and images. Keep text actions operable, inputs editable and information in the same order at all widths. Use the same steps, state, controls and navigation rules as higher levels. Keep this mode independent of product styling.

## 2 · Wireframe

Treat this as a finished interaction design in grayscale. Own the hierarchy, layout, content and state transitions. Ignore visual branding and product component styling at this level. Preserve product vocabulary, domain rules, realistic data shape and accessibility. Use order, size, weight, spacing, tone and finally fill to establish hierarchy. Use one dark primary action, no more than three text tones and labeled image placeholders. Use icons only where the task calls for them. No marketing illustration, decoration, accent color or simulated handwriting. The review toolbar and pen marks are separate from the product.

- White surfaces, #f5f5f5 canvas, #181818 text, #565656 secondary text, #202020 primary action. Use 1px gray dividers, clear control boundaries and a 2px focus ring. No shadows. Use typography, spacing and line weight to signal priority. Never rely on gray alone for state.
- System sans. 28–38px heading, 16px body with 1.5 line height, 13–14px supporting text. Space on a 4px grid with 8px within related groups, 16px between controls and 24–32px between sections. Use at least 44px touch targets. Form columns typically 440–540px. Adapt to actual task density. Don't put every block in a card.
- Give each screen one clear job. Use genuine titles and action verbs, explain why a sensitive request appears and what happens next. Distinguish preview, permission, signup and publication. Supply realistic empty, loading, validation, failure, recovery, success, cancel and back behavior where applicable. Keep entered data on back. Show errors by the field with an actionable fix. Do not invent benefits, permissions or compliance claims.
- Use direct changes for selection, a short 120–180ms transition for forward/back, and a sheet only for a scoped subtask. Preserve scroll and focus when returning. Move focus to a meaningful heading on navigation. Support keyboard, touch, narrow screens, large text and reduced motion. Test long copy and failure paths.
- Exit criterion: a user can explain what they are agreeing to and complete or abandon the flow. Missing content decisions stay visible in review notes.

## 3 · Full fidelity

Inspect the project first. Locate actual tokens, typography, theme, components, layouts and neighboring screens. Reuse them and cite the files. Respect an existing brand even if incomplete. Extend its conventions for gaps. Avoid applying a global fallback theme over product components.

When the project lacks a system, use the following original fallback. The reference mix is a deliberate interpretation.

- Ramp informs editorial hierarchy and a single scarce highlighter action. https://styles.refero.design/style/b38702a0-75ab-474c-9106-00b624535825
- Intercom informs editorial spacing, approachable explanatory language and occasional editorial type. https://styles.refero.design/style/12255b63-e506-4bc1-a4cd-d05487de32f3
- Linear informs aligned controls, precise spacing, restrained borders, compact utility typography and predictable keyboard behavior. https://styles.refero.design/style/90ce5883-bb24-4466-93f7-801cd617b0d1
- Hightouch homepage, https://hightouch.com/ inspected 2026-12-18. Approximate sRGB from the landing page Amplify OKLCH variables: Neutral 50/100/300/700 = #ffffff / #f5f6fa / #dfe2ea / #52555e, Blue 100/500/700 = #eaf3ff / #4894ff / #1f5fcc, Navy 300/900 = #cbeffd / #15132b, Pink 300 = #ffd4ed. For this fallback use white surfaces, cool off-white canvas, navy ink, neutral borders and muted type. Use bright Blue 500 for focus with separation and Blue 700 under white button text. A navy navigation region can use pale cyan secondary text and a single pink selected marker. Never impose this palette on grayscale wireframes or projects with an established brand. Use 8–10px radii, subtle elevation for layered content, 4px baseline and 44px minimum touch targets. Use system sans for product UI, optional editorial serif for welcoming display moments, monospace sparingly for metadata. Prefer a compact sans heading on task-dense views. Motion should explain a change. Verify contrast and state styling.
- Use UI SDK (https://ui-sdk.dev/docs) for behaviors in the fallback. Match the project framework and read the installed SDK docs before coding. For React 19 use @ui-sdk/react and @ui-sdk/core. See assets/Example.jsx and assets/study.css for a controlled Tabs comparison tested against beta.25. Preserve project dependencies and lockfile policy. Use semantic native controls for simple actions and SDK primitives for compound behavior. Never replace a working project component solely to introduce the SDK. If blocked, identify the limitation, keep native interactions usable and disclose substitutions.

## Implementation

assets/fidelity.css is a scoped starter. Apply class stp and data-fidelity="narrative", "wireframe" or "full" to the active data-screen container. Add fidelity to flow.json, grounding records, screen captures and review exports. Keep the screen ID and user state stable through fidelity changes. Store ink separately across levels. The example mounts in #app with React 19, uses study.css and fidelity.css and loads review.js once after the mount node. For an existing project use its own UI in full mode. The CSS sample demonstrates defaults, not an enforced layout. Protect a review copy from production actions. Keep comparisons outside the product surface.
