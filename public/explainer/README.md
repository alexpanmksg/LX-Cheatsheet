# Permissions explainer

A scrolling, 13-scene explainer of Linux permissions, served at `/LX-Cheatsheet/explainer/`. It's linked from cheatsheet sections 09–12 through each section's `explainer` field in `src/content/sections.js`.

Plain HTML, CSS and JavaScript with no build step and no libraries. Vite copies `public/` into `dist/` as-is. To view it without the dev server, open `index.html` directly.

- `index.html`: every scene is a `<section class="scene" id="scene-N" data-steps="K">`.
- `main.js`: as you scroll through a scene, the script sets `--p` (0–1, drives the parallax) and adds classes `s1` … `sK` for each step reached. Scenes 7 (switches) and 9 (umask picker) also run their own small logic.
- `styles.css`: `.rev.at-N` fades in at step N; `.show-N` and `.hide-N` swap content in place.

Layout behaviour:
- Wide screens (≥ 900 × 780): each stage pins while its scene plays.
- Smaller screens: scenes scroll normally with gentle parallax.
- `prefers-reduced-motion`: every scene shows its end state.

Design follows the cheatsheet's Bit Lab rules: sage for structure, orange only for output. The owner, group and others classes are told apart by fill style and a label, not by colour.

The commands are Kali examples, for copying only. The sandbox runs Alpine, so there's no Try it here.
