---
name: deckmaster-theme
description: >
  Create valid DeckMaster theme packs: a manifest, prompt, and assets that let
  an LLM apply a visual world to a DeckMaster deck. Use when a user wants to
  design, modify, validate, or package a DeckMaster theme.
argument-hint: "[theme brief]"
license: MIT
---

# DeckMaster Theme Skill

A DeckMaster theme is an **AI-readable visual context pack**. It is not just a CSS palette and it is not a slide template.

A valid theme pack gives DeckMaster and an LLM enough structured information to apply a visual world to an existing or generated deck.

```text
Deck = content model
Theme = visual context model
AI = bridge between them
```

## Output contract

When asked to create a theme, output a complete folder like this:

```text
my-theme/
├── deckmaster-theme.json
├── prompts/
│   └── apply.md
├── assets/
│   ├── background.svg
│   └── ornament.svg
└── previews/
    └── preview.svg
```

The theme must include:

1. `deckmaster-theme.json`
2. `prompts/apply.md`
3. at least two assets under `assets/`
4. asset paths that exactly match the files you create
5. IDs that are lowercase kebab-case
6. no executable code
7. no remote asset dependencies

## What belongs in a theme

A theme controls visual feel:

- color tokens
- typography suggestions
- background style
- ornamental assets
- texture assets
- frame/divider/icon assets
- layout tone
- a prompt telling an AI how to apply the theme

A theme does **not** define the full deck structure. That is a template. A theme may influence layout, but it should not require a fixed slide count.

## Manifest shape

Use this shape:

```json
{
  "schema_version": "0.1",
  "id": "my-theme",
  "name": "My Theme",
  "description": "A clear one-sentence description of the visual world.",
  "author": "DeckMaster contributor",
  "license": "MIT",
  "preview": "previews/preview.svg",
  "tags": ["technical", "bold"],
  "tokens": {
    "background": "#ffffff",
    "foreground": "#111111",
    "accent": "#ff4f00",
    "accent_2": "#00a6ff",
    "muted": "#6b7280",
    "panel": "#f4f4f5",
    "border": "#111111"
  },
  "typography": {
    "heading": "Inter Black, Arial Black, sans-serif",
    "body": "Inter, system-ui, sans-serif",
    "mono": "SFMono-Regular, Consolas, monospace",
    "tone": "bold headings, clean body text"
  },
  "layout": {
    "density": "balanced",
    "corner_radius": "sharp",
    "preferred_composition": "strong title block, one visual anchor, generous margins"
  },
  "assets": [
    {
      "id": "background-grid",
      "path": "assets/background-grid.svg",
      "role": "background",
      "mime": "image/svg+xml",
      "description": "A full-slide background grid.",
      "recommended_use": "Use as a low-opacity slide background.",
      "placement": "full-slide",
      "safe_area": "bleed"
    }
  ],
  "prompts": {
    "apply": "prompts/apply.md"
  }
}
```

## Prompt requirements

`prompts/apply.md` should tell the LLM:

- the theme's mood
- which tokens to use
- how to use each asset by asset ID
- which layouts are preferred
- what to avoid
- how to preserve readability
- how to keep generated DeckMaster JSON valid

Never tell the model to invent file paths. It should reference assets by the IDs in the manifest.

## Asset rules

Prefer SVG for generated assets because SVGs are text-diffable and easy for AI tools to inspect.

Assets should be:

- original
- local
- small enough to ship
- named clearly
- documented in the manifest
- safe to place on slides without hiding text

Do not include copyrighted logos, brand mascots, celebrity likenesses, stock-photo watermarks, or assets that require unclear licensing.

## Theme design checklist

Before final output, verify:

- The manifest parses as JSON.
- Every manifest asset exists.
- Every prompt path exists.
- Every preview path exists if declared.
- Asset IDs are stable and descriptive.
- The theme has at least two visual assets.
- The prompt names the assets by ID.
- The theme can work across title, content, chart, and closing slides.
- Contrast is high enough for projection.

## Good theme brief expansion

When the user gives a rough vibe, translate it into a disciplined visual system.

Bad:

```text
Make it cyberpunk and cool.
```

Good:

```text
Controlled cyberpunk: dark graphite background, cyan/magenta accents, subtle grid and circuit ornaments, technical but not nightclub. Headings are sharp. Body text remains calm and readable. Use neon only as framing, not as paragraph text.
```

## Delivery format

For a new theme, provide the complete file tree and all files. For edits to an existing theme, provide exact replacement files or block swaps.

The theme is finished only when the user can drop the folder into `themes/` and run the validator without guessing.
