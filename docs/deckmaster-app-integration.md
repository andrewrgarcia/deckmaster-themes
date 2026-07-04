# DeckMaster App Integration Notes

Recommended v1 product flow:

1. Bundle a stable snapshot of selected themes inside the DeckMaster app.
2. Show these themes in the Themes module.
3. Add a card: "Make your own theme" linking to `skills/deckmaster-theme/SKILL.md`.
4. Keep repo/GitHub loading optional and explicit for later.
5. Do not fetch this repo automatically on app boot; preserve local-first behavior.

Suggested app copy:

```text
Make your own theme
Use the DeckMaster Theme Skill with your LLM to create a valid theme pack.
```

Future imports:

- Import theme ZIP
- Import local folder in desktop builds
- Load from GitHub URL
- Team/private hosted brand kits

Paid boundary:

- hosted private brand kits
- team theme sync
- server-side theme resolution
- high-fidelity PPTX/PDF rendering
