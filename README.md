# DeckMaster Themes

Open, AI-readable theme packs for DeckMaster.

DeckMaster themes are not only color palettes. A theme is a small, portable visual context pack:

- a strict `deckmaster-theme.json` manifest
- a prompt that tells an LLM how to apply the visual world
- local assets such as SVG ornaments, textures, backgrounds, frames, and icons
- optional preview assets

The goal is simple:

```text
Deck = content model
Theme = visual context model
AI = bridge between them
```

## Repository layout

```text
deckmaster-themes/
├── schema/
│   └── deckmaster-theme.schema.json
├── skills/
│   └── deckmaster-theme/
│       ├── SKILL.md
│       ├── examples/
│       └── evals/
├── themes/
│   ├── neo-brutalist-fire/
│   ├── olden-sigil/
│   ├── controlled-cyberpunk/
│   └── consultant-ai-clean/
└── tools/
    └── validate-theme.ts
```

## Theme pack layout

Each theme lives in its own folder:

```text
themes/my-theme/
├── deckmaster-theme.json
├── prompts/
│   └── apply.md
├── assets/
│   ├── background.svg
│   └── ornament.svg
└── previews/
    └── preview.svg
```

## Validate themes

```bash
pnpm install
pnpm validate
```

Or validate one theme:

```bash
pnpm validate themes/neo-brutalist-fire
```

The validator intentionally does not execute theme code. Theme repos are data: JSON, Markdown, SVG, PNG, JPG, WebP, and GIF assets.

## Make your own theme

Use the skill file at:

```text
skills/deckmaster-theme/SKILL.md
```

Give it to your LLM and ask it to create a DeckMaster theme pack. The LLM should output a folder containing a valid manifest, an application prompt, and at least two usable visual assets.

## Built-in reference themes

This repo starts with four reference themes:

- `neo-brutalist-fire` — bold, sharp, web-native, high-energy.
- `olden-sigil` — papyrus cream, ordered, ornamental, lightly arcane.
- `controlled-cyberpunk` — neon grid, dark technical atmosphere, restrained cyberpunk.
- `consultant-ai-clean` — institution-ready, polished, AI-forward, professional.

## Product boundary

These public themes are intended to stay free and open. Paid DeckMaster features can live around convenience and high-fidelity rendering: hosted private brand kits, team sync, one-click backend theme resolution, PPTX export, and high-fidelity PDF export.
