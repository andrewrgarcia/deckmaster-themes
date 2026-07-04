# Basic DeckMaster Theme Eval

Given a generated theme folder, check:

1. `deckmaster-theme.json` exists and parses as JSON.
2. `schema_version` is `0.1`.
3. `id` is lowercase kebab-case.
4. `tokens.background`, `tokens.foreground`, `tokens.accent`, and `tokens.muted` exist.
5. `assets.length >= 2`.
6. Every `assets[].path` exists.
7. Every asset has `id`, `role`, `mime`, and `description`.
8. `prompts.apply` exists.
9. The apply prompt references the theme mood and the asset IDs.
10. There is no executable code inside the theme folder.
